// Web Worker simplificado para filtrar datos rápidamente
// Versión optimizada con procesamiento por lotes y paginación correcta

addEventListener('message', ({ data }) => {
  try {
    const { data: productores, filters, pageIndex, pageSize } = data;
    const totalItems = productores.length;
    
    // Reportar inicio del proceso
    postMessage({
      status: 'progress',
      progress: 0,
      message: `Iniciando filtrado de ${totalItems} registros...`
    });
    
    // Procesar en lotes pequeños para evitar bloqueo
    const BATCH_SIZE = 1000;
    const filteredItems = [];
    let processedCount = 0;
    
    // Procesar datos por lotes
    function processBatch() {
      const start = processedCount;
      const end = Math.min(start + BATCH_SIZE, totalItems);
      
      // Aplicar filtros al lote actual
      for (let i = start; i < end; i++) {
        const prod = productores[i];
        if (!prod) continue;
        
        const matchSexo = !filters.sexo?.length || filters.sexo.includes(prod.cSexo);
        const matchCurp = !filters.curp || (prod.cCURP || '').toLowerCase().includes(filters.curp.toLowerCase());
        const matchEntidad = !filters.entidad?.length || filters.entidad.includes(prod.cDescEntidadFederativa);
        const matchMunicipio = !filters.municipio?.length || filters.municipio.includes(prod.cDescMunicipio);
        const matchCategoria = !filters.categoria?.length || filters.categoria.includes(prod.cDescCategoriaCultivo);
        const matchCultivo = !filters.cultivo?.length || filters.cultivo.includes(prod.cDescCultivoSistema);
        
        if (matchSexo && matchCurp && matchEntidad && matchMunicipio && matchCategoria && matchCultivo) {
          filteredItems.push(prod);
        }
      }
      
      // Actualizar contador de procesados
      processedCount = end;
      
      // Calcular y reportar progreso
      const progressPercent = Math.round((processedCount / totalItems) * 100);
      postMessage({
        status: 'progress',
        progress: progressPercent,
        message: `Procesado ${processedCount} de ${totalItems} registros (${progressPercent}%)`
      });
      
      // Continuar si no hemos terminado
      if (processedCount < totalItems) {
        // Dar tiempo al hilo principal para respirar
        setTimeout(processBatch, 0);
      } else {
        // Hemos terminado de filtrar, aplicar paginación
        const total = filteredItems.length;
        const start = pageIndex * pageSize;
        const end = Math.min(start + pageSize, total);
        const page = filteredItems.slice(start, end);
        
        // Calcular totales
        const totalHombres = filteredItems.filter(p => p.cSexo === 'Hombre').length;
        const totalMujeres = filteredItems.filter(p => p.cSexo === 'Mujer').length;
        
        // Guardar lista completa filtrada para no tener que volver a filtrar al paginar
        postMessage({
          page,                   // Sólo los registros para la página actual
          filteredData: filteredItems, // Todos los registros filtrados
          total,                  // Total de registros filtrados
          totalHombres,
          totalMujeres,
          status: 'success',
          message: `Filtrado completado: ${total} resultados encontrados`
        });
      }
    }
    
    // Iniciar procesamiento
    processBatch();
    
  } catch (error) {
    // Manejar errores
    console.error('Error en filtro-simple.worker:', error);
    postMessage({
      page: [],
      filteredData: [],
      total: 0,
      totalHombres: 0,
      totalMujeres: 0,
      status: 'error',
      message: error instanceof Error ? error.message : 'Error desconocido al filtrar'
    });
  }
});
