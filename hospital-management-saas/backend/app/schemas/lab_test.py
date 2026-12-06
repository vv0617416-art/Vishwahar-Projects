from pydantic import BaseModel


class LabTestCreate(BaseModel):
    hospital_id: int
    patient_id: int
    doctor_id: int
    test_name: str
    test_result: str
    status: str


class LabTestRequest(BaseModel):
    hospital_id: int
    patient_id: int
    test_name: str


class LabTestUpdate(BaseModel):
    test_name: str
    test_result: str
    status: str


class LabTestResponse(BaseModel):
    id: int
    hospital_id: int
    patient_id: int
    doctor_id: int
    test_name: str
    test_result: str
    status: str

    class Config:
        from_attributes = True