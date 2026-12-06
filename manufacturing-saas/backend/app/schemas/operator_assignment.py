from pydantic import BaseModel


class OperatorAssignmentCreate(BaseModel):
    operator_id: int