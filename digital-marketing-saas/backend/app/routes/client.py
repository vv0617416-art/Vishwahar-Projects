from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.db.database import get_db

from app.models.client import Client
from app.models.user import User
from app.models.subscription import Subscription

from app.schemas.client import (
    ClientCreate,
    ClientUpdate
)

from app.core.deps import (
    get_current_user,
    require_role
)

from app.core.security import hash_password

from app.services.subscription import PLANS


router = APIRouter(
    prefix="/clients",
    tags=["Clients"]
)

@router.post("/")
def create_client(
    data: ClientCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):


    subscription = db.query(
        Subscription
    ).filter(
        Subscription.organization_id ==
        current_user.organization_id,

        Subscription.status == "active"
    ).first()


    if not subscription:

        raise HTTPException(
            status_code=400,
            detail="Active subscription required"
        )



    plan = PLANS.get(
        subscription.plan
    )


    if not plan:

        raise HTTPException(
            status_code=400,
            detail="Invalid subscription plan"
        )



    client_count = db.query(
        Client
    ).filter(
        Client.organization_id ==
        current_user.organization_id
    ).count()


    if plan["clients"] is not None:

        if client_count >= plan["clients"]:

            raise HTTPException(
                status_code=400,
                detail=(
                    f"{subscription.plan} plan allows only "
                    f"{plan['clients']} clients"
                )
            )




    existing_client = db.query(
        Client
    ).filter(
        Client.email == data.email
    ).first()


    if existing_client:

        raise HTTPException(
            status_code=400,
            detail="Client email already registered"
        )


 

    existing_user = db.query(
        User
    ).filter(
        User.email == data.email
    ).first()


    if existing_user:

        raise HTTPException(
            status_code=400,
            detail="Email already registered as a user"
        )



    client = Client(

        organization_id =
            current_user.organization_id,

        company_name =
            data.company_name,

        contact_name =
            data.contact_name,

        email =
            data.email,

        phone =
            data.phone
    )


    db.add(client)

    db.commit()

    db.refresh(client)




    client_user = User(

        organization_id =
            current_user.organization_id,

        full_name =
            data.contact_name,

        email =
            data.email,

        hashed_password =
            hash_password(
                data.password
            ),

        role =
            "client",

        is_active =
            True
    )


    db.add(client_user)

    db.commit()

    db.refresh(client_user)



    return {

        "message":
            "Client created successfully",

        "client": {

            "id":
                client.id,

            "organization_id":
                client.organization_id,

            "company_name":
                client.company_name,

            "contact_name":
                client.contact_name,

            "email":
                client.email,

            "phone":
                client.phone,

            "created_at":
                client.created_at

        },

        "login": {

            "email":
                client_user.email,

            "role":
                client_user.role

        }

    }




@router.get("/")
def get_clients(
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    clients = db.query(
        Client
    ).filter(
        Client.organization_id ==
        current_user.organization_id
    ).all()


    return clients




@router.get("/{client_id}")
def get_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        get_current_user
    )
):

    client = db.query(
        Client
    ).filter(
        Client.id == client_id,

        Client.organization_id ==
        current_user.organization_id
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )


    return client




@router.put("/{client_id}")
def update_client(
    client_id: int,
    data: ClientUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    client = db.query(
        Client
    ).filter(
        Client.id == client_id,

        Client.organization_id ==
        current_user.organization_id
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )



    if data.email != client.email:

        existing_client = db.query(
            Client
        ).filter(
            Client.email == data.email,

            Client.id != client.id
        ).first()


        if existing_client:

            raise HTTPException(
                status_code=400,
                detail="Client email already registered"
            )


        existing_user = db.query(
            User
        ).filter(
            User.email == data.email
        ).first()


        if existing_user:

            raise HTTPException(
                status_code=400,
                detail="Email already registered as a user"
            )


    old_email = client.email

    client.company_name = (
        data.company_name
    )

    client.contact_name = (
        data.contact_name
    )

    client.email = (
        data.email
    )

    client.phone = (
        data.phone
    )




    client_user = db.query(
        User
    ).filter(
        User.email == old_email,

        User.organization_id ==
        current_user.organization_id,

        User.role == "client"
    ).first()


    if client_user:

        client_user.full_name = (
            data.contact_name
        )

        client_user.email = (
            data.email
        )


    db.commit()

    db.refresh(client)


    return {

        "message":
            "Client updated successfully",

        "client":
            client

    }




@router.delete("/{client_id}")
def delete_client(
    client_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(
        require_role("organization_admin")
    )
):

    client = db.query(
        Client
    ).filter(
        Client.id == client_id,

        Client.organization_id ==
        current_user.organization_id
    ).first()


    if not client:

        raise HTTPException(
            status_code=404,
            detail="Client not found"
        )




    client_user = db.query(
        User
    ).filter(
        User.email == client.email,

        User.organization_id ==
        current_user.organization_id,

        User.role == "client"
    ).first()



    if client_user:

        db.delete(client_user)


    

    db.delete(client)

    db.commit()


    return {

        "message":
            "Client and login account deleted successfully"

    }