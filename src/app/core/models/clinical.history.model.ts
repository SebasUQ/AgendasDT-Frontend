export interface clinicalHistoryRequest {
  treatmentId: string;
  diagnosis: string;
  observations: string;
}


export interface clinicalHistoryResponse {
  id: string;
  patientId: number;
  treatmentId: string;
  diagnosis: string;
  observations: string;
}
