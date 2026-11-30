export interface PRONATCatEstatusOperacionDTO {
  
    iCveEstatusOperacion?: number;
    cTipoEstatusOperacion: string;  // Required (non-nullable in C#)
    cDescEstatusOperacion?: string;
    bActivo?: boolean;
  }
