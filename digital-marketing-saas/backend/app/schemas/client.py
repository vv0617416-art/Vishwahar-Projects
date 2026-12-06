from pydantic import BaseModel, EmailStr




class ClientCreate(BaseModel):

    company_name: str

    contact_name: str

    email: EmailStr

    phone: str | None = None

    password: str



class ClientUpdate(BaseModel):

    company_name: str

    contact_name: str

    email: EmailStr

    phone: str | None = None