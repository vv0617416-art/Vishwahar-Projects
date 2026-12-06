
from types import SimpleNamespace

from app.models.chat_session import ChatSession
from app.models.document import Document
from app.models.document_chunk import DocumentChunk
from app.models.document_citation import DocumentCitation
from app.models.user import User
from app.models.workspace import Workspace
from app.models.workspace_member import WorkspaceMember
from app.services import chat_service


def test_keyword_search_finds_authorized_document(
    client,
    db_session,
    seeded,
):
    document = Document(
        workspace_id=seeded["workspace"].id,
        owner_id=seeded["user"].id,
        title="Leave Policy",
        original_filename="leave.txt",
        file_type="txt",
        file_size=50,
        storage_path="storage/documents/leave.txt",
        processing_status="COMPLETED",
        extracted_text="Employees receive 20 days of annual leave.",
    )

    db_session.add(document)
    db_session.commit()
    db_session.refresh(document)

    db_session.add(
        DocumentChunk(
            document_id=document.id,
            chunk_index=0,
            content="Employees receive 20 days of annual leave.",
        )
    )
    db_session.commit()

    response = client.get(
        "/search",
        params={
            "q": "annual leave",
            "workspace_id": seeded["workspace"].id,
        },
    )

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["document_id"] == document.id


def test_search_does_not_return_other_workspaces(
    client,
    db_session,
    seeded,
):
    outsider = User(
        full_name="Private User",
        email="private@example.com",
        hashed_password="unused",
        role="member",
        is_active=True,
    )
    db_session.add(outsider)
    db_session.commit()
    db_session.refresh(outsider)

    workspace = Workspace(
        name="Private Workspace",
        owner_id=outsider.id,
    )
    db_session.add(workspace)
    db_session.commit()
    db_session.refresh(workspace)

    db_session.add(
        WorkspaceMember(
            workspace_id=workspace.id,
            user_id=outsider.id,
            role="owner",
        )
    )

    document = Document(
        workspace_id=workspace.id,
        owner_id=outsider.id,
        title="Secret Policy",
        original_filename="secret.txt",
        file_type="txt",
        file_size=30,
        storage_path="storage/documents/secret.txt",
        processing_status="COMPLETED",
        extracted_text="Project keyword confidential access.",
    )
    db_session.add(document)
    db_session.commit()
    db_session.refresh(document)

    db_session.add(
        DocumentChunk(
            document_id=document.id,
            chunk_index=0,
            content="Project keyword confidential access.",
        )
    )
    db_session.commit()

    response = client.get(
        "/search",
        params={"q": "confidential"},
    )

    assert response.status_code == 200
    assert all(
        item["document_id"] != document.id
        for item in response.json()
    )


def test_ai_answer_uses_retrieved_context_and_citations(
    db_session,
    seeded,
    monkeypatch,
):
    session = ChatSession(
        workspace_id=seeded["workspace"].id,
        user_id=seeded["user"].id,
        title="Policy questions",
    )
    db_session.add(session)
    db_session.commit()
    db_session.refresh(session)

    document = Document(
        workspace_id=seeded["workspace"].id,
        owner_id=seeded["user"].id,
        title="Leave Policy",
        original_filename="leave.txt",
        file_type="txt",
        file_size=60,
        storage_path="storage/documents/leave.txt",
        processing_status="COMPLETED",
        extracted_text="Employees may take 20 days of annual leave.",
    )
    db_session.add(document)
    db_session.commit()
    db_session.refresh(document)

    chunk = DocumentChunk(
        document_id=document.id,
        chunk_index=0,
        content="Employees may take 20 days of annual leave.",
    )
    db_session.add(chunk)
    db_session.commit()
    db_session.refresh(chunk)

    fake_response = SimpleNamespace(
        choices=[
            SimpleNamespace(
                message=SimpleNamespace(
                    content="The policy allows 20 days of annual leave."
                )
            )
        ]
    )

    fake_client = SimpleNamespace(
        chat=SimpleNamespace(
            completions=SimpleNamespace(
                create=lambda **kwargs: fake_response
            )
        )
    )

    monkeypatch.setattr(
        chat_service,
        "get_openai_client",
        lambda: fake_client,
    )

    result = chat_service.answer_question(
        db=db_session,
        session_id=session.id,
        user_id=seeded["user"].id,
        question="How many days of annual leave are allowed?",
    )

    assert "20 days" in result["answer"]
    assert len(result["citations"]) == 1
    assert result["citations"][0]["document_id"] == document.id

    saved_citation = (
        db_session.query(DocumentCitation)
        .filter(
            DocumentCitation.document_id == document.id
        )
        .first()
    )

    assert saved_citation is not None


def test_ai_failure_returns_gateway_error(
    client,
    seeded,
    monkeypatch,
):
    def fake_answer_question(**kwargs):
        raise RuntimeError("Simulated AI timeout")

    monkeypatch.setattr(
        "app.routers.chat.answer_question",
        fake_answer_question,
    )

    response = client.post(
        "/chat/sessions/1/messages",
        json={"question": "What does the policy say?"},
    )

    assert response.status_code == 502
    assert "AI service failed" in response.json()["detail"]
