from pydantic import BaseModel


class MachineAssignmentCreate(BaseModel):
    machine_id: int