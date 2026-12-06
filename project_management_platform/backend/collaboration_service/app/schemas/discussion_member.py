from pydantic import BaseModel, ConfigDict


class DiscussionMemberCreate(BaseModel):
    user_id: int


class DiscussionMemberResponse(BaseModel):
    id: int
    discussion_id: int
    user_id: int

    model_config = ConfigDict(from_attributes=True)