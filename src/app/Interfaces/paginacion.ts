export interface PaginacionRequest {
  pageNumber: number;
  pageSize: number;
  sortBy?: string;
  sortDirection?: 'ASC' | 'DESC';
  searchTerm?: string;
  filtroProblemas?: string; // Filtro múltiple: "SinECA,SinTecnico,SinPredio,MultiplesECAs,MultiplesTecnicos,ECANoCoincide"
}

export interface PaginacionResponse<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalRecords: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}
