SET STATISTICS PROFILE ON;

EXEC [SP_PRONAT_ProductoresConVerificacion_Detalle_JPA] 

SET STATISTICS PROFILE OFF;


USE [admin_PRONAT]
GO
/****** Object:  StoredProcedure [dbo].[SP_PRONAT_ProductoresConVerificacion_Detalle]    Script Date: 24/11/2025 01:10:53:PM ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
ALTER PROCEDURE [dbo].[SP_PRONAT_ProductoresConVerificacion_Detalle_JPA] 
    @iCveEntidadFederativa INT = NULL,
    @iCveTecnico INT = NULL,
    @iCveUsuarioUltimaActualizacion INT = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @iCveRol INT;
    DECLARE @iCveCultivoFiltro INT = NULL;
    
    IF @iCveUsuarioUltimaActualizacion IS NOT NULL
    BEGIN
        SELECT @iCveRol = icverol 
        FROM MIG_Usuarios WITH (NOLOCK) 
        WHERE iCveUsuario = @iCveUsuarioUltimaActualizacion;
        
        SET @iCveCultivoFiltro = CASE @iCveRol 
            WHEN 9 THEN 11 WHEN 10 THEN 12 WHEN 11 THEN 21 ELSE NULL 
        END;
    END

    -- ⚡ PASO 1: JOIN directo sin tablas temporales intermedias (eliminar overhead)
    -- Crear tabla de relaciones válidas en UN SOLO PASO
    SELECT 
        tp.iCveProductor, 
        tp.iCveTecnico,
        p.iCveEntidadFederativa,
        p.iCveMunicipio
    INTO #Rel
    FROM dbo.PRONAT_Tecnico_Productor tp WITH (NOLOCK, INDEX(IX_PRONAT_Tecnico_Productor_Optimizado))
    INNER JOIN dbo.PRONAT_Tecnico t WITH (NOLOCK, INDEX(IX_PRONAT_Tecnico_Estatus_Covering)) 
        ON tp.iCveTecnico = t.iCveTecnico
        AND t.iCveEstatusOperacion = 7
        AND (@iCveTecnico IS NULL OR t.iCveTecnico = @iCveTecnico)
    INNER JOIN dbo.PRONAT_Productor p WITH (NOLOCK) 
        ON tp.iCveProductor = p.iCveProductor
        AND p.iCveEstatusOperacion = 5
        AND (@iCveEntidadFederativa IS NULL OR p.iCveEntidadFederativa = @iCveEntidadFederativa)
        AND (@iCveCultivoFiltro IS NULL OR p.iCveCultivoSistema = @iCveCultivoFiltro)
    WHERE tp.bActivo = 1
    OPTION (MAXDOP 4, HASH JOIN, OPTIMIZE FOR UNKNOWN);
    
    CREATE CLUSTERED INDEX IX_Rel ON #Rel(iCveProductor) WITH (MAXDOP = 4);
    CREATE NONCLUSTERED INDEX IX_Rel_Tec ON #Rel(iCveTecnico) WITH (MAXDOP = 4);

    -- ⚡ PASO 2: Verificaciones con INNER JOIN (más rápido que EXISTS)
    SELECT 
        r.iCveProductor, 
        MAX(pv.dFechaRegistro) AS dUltimaVerificacion, 
        COUNT(*) AS iTotalVerificaciones
    INTO #Ver
    FROM #Rel r
    INNER JOIN dbo.PRONAT_Productor_Verificacion pv WITH (NOLOCK, INDEX(IX_PRONAT_Productor_Verificacion_Covering))
        ON r.iCveProductor = pv.iCveProductor
    GROUP BY r.iCveProductor
    OPTION (MAXDOP 4);
    
    CREATE CLUSTERED INDEX IX_Ver ON #Ver(iCveProductor) WITH (MAXDOP = 4);

    -- ⚡ PASO 3: Resultado final
    SELECT 
        t.iCveTecnico,
        t.cNombre + ' ' + ISNULL(t.cPrimerApellido, '') + ' ' + ISNULL(t.cSegundoApellido, '') AS cNombreTecnico,
        t.cCURP as cCURPTecnico,
        p.iCveProductor,
        p.cNombre + ' ' + ISNULL(p.cPrimerApellido, '') + ' ' + ISNULL(p.cSegundoApellido, '') AS cNombreProductor,
        p.cCURP as cCURPProductor,
        ISNULL(ef.cDescEntidadFederativa, '') AS cEstado,
        ISNULL(m.cDescMunicipio, '') AS cMunicipio,
        CASE WHEN v.iCveProductor IS NOT NULL THEN 'VERIFICADO' ELSE 'NO VERIFICADO' END AS cEstatusVerificacion,
        v.dUltimaVerificacion,
        ISNULL(v.iTotalVerificaciones, 0) AS iTotalVerificaciones
    FROM #Rel r
    INNER JOIN dbo.PRONAT_Tecnico t WITH (NOLOCK) ON r.iCveTecnico = t.iCveTecnico
    INNER JOIN dbo.PRONAT_Productor p WITH (NOLOCK) ON r.iCveProductor = p.iCveProductor
    LEFT JOIN dbo.CatEntidadFederativa ef WITH (NOLOCK) ON r.iCveEntidadFederativa = ef.iCveEntidadFederativa AND ef.bEstatus = 1
    LEFT JOIN dbo.CatMunicipio m WITH (NOLOCK) ON r.iCveEntidadFederativa = m.iCveEntidadFederativa AND r.iCveMunicipio = m.iCveMunicipio AND m.bEstatus = 1
    LEFT JOIN #Ver v ON r.iCveProductor = v.iCveProductor
    ORDER BY r.iCveTecnico, r.iCveProductor
    OPTION (MAXDOP 4, HASH JOIN);

    DROP TABLE #Rel, #Ver;

END





da como resultado

175550	1	SELECT p.iCveProductor, p.iCveEntidadFederativa, p.iCveMunicipio        INTO #Prod        FROM dbo.PRONAT_Productor p WITH (NOLOCK)        WHERE p.iCveEstatusOperacion = 5          AND (@iCveEntidadFederativa IS NULL OR p.iCveEntidadFederativa = @iCveEntidadFederativa)          AND (@iCveCultivoFiltro IS NULL OR p.iCveCultivoSistema = @iCveCultivoFiltro)	1	1	0	NULL	NULL	NULL	NULL	68762.01	NULL	NULL	NULL	4.454446	NULL	NULL	SELECT INTO	0	NULL
175550	1	  |--Parallelism(Gather Streams)	1	2	1	Parallelism	Gather Streams	NULL	NULL	68762.01	0	0.03926555	9	4.454446	NULL	NULL	PLAN_ROW	1	1
175550	8	       |--Table Insert(OBJECT:([#Prod]), SET:([#Prod].[iCveProductor] = [Expr1004],[#Prod].[iCveEntidadFederativa] = [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEntidadFederativa] as [p].[iCveEntidadFederativa],[#Prod].[iCveMunicipio] = [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveMunicipio] as [p].[iCveMunicipio]))	1	3	2	Table Insert	Insert	OBJECT:([#Prod]), SET:([#Prod].[iCveProductor] = [Expr1004],[#Prod].[iCveEntidadFederativa] = [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEntidadFederativa] as [p].[iCveEntidadFederativa],[#Prod].[iCveMunicipio] = [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveMunicipio] as [p].[iCveMunicipio])	NULL	68762.01	0.1351032	0.008595251	9	4.415181	NULL	NULL	PLAN_ROW	1	1
0	0	            |--Compute Scalar(DEFINE:([Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Productor].[iCveProductor] as [p].[iCveProductor],(-7),(0),N'#Prod')))	1	4	3	Compute Scalar	Compute Scalar	DEFINE:([Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Productor].[iCveProductor] as [p].[iCveProductor],(-7),(0),N'#Prod'))	[Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Productor].[iCveProductor] as [p].[iCveProductor],(-7),(0),N'#Prod')	68762.01	0	0.002804575	27	4.22717	[p].[iCveEntidadFederativa], [p].[iCveMunicipio], [Expr1004]	NULL	PLAN_ROW	1	1
175550	8	                 |--Clustered Index Scan(OBJECT:([admin_PRONAT].[dbo].[PRONAT_Productor].[PK__PRONAT_P__C3DA8086074CD82B] AS [p]), WHERE:([admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEstatusOperacion] as [p].[iCveEstatusOperacion]=(5) AND ([@iCveEntidadFederativa] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEntidadFederativa] as [p].[iCveEntidadFederativa]=[@iCveEntidadFederativa]) AND ([@iCveCultivoFiltro] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveCultivoSistema] as [p].[iCveCultivoSistema]=[@iCveCultivoFiltro])))	1	5	4	Clustered Index Scan	Clustered Index Scan	OBJECT:([admin_PRONAT].[dbo].[PRONAT_Productor].[PK__PRONAT_P__C3DA8086074CD82B] AS [p]), WHERE:([admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEstatusOperacion] as [p].[iCveEstatusOperacion]=(5) AND ([@iCveEntidadFederativa] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveEntidadFederativa] as [p].[iCveEntidadFederativa]=[@iCveEntidadFederativa]) AND ([@iCveCultivoFiltro] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Productor].[iCveCultivoSistema] as [p].[iCveCultivoSistema]=[@iCveCultivoFiltro]))	[p].[iCveProductor], [p].[iCveEntidadFederativa], [p].[iCveMunicipio]	68762.01	4.193495	0.03086995	27	4.224365	[p].[iCveProductor], [p].[iCveEntidadFederativa], [p].[iCveMunicipio]	NULL	PLAN_ROW	1	1


0	1	insert [#Prod_______________________________________________________________________________________________________________000000000114] select * from [#Prod_______________________________________________________________________________________________________________000000000114] option (maxdop 1)	2	1	0	NULL	NULL	NULL	NULL	175550	NULL	NULL	NULL	17.5147	NULL	NULL	INSERT	0	NULL
0	1	  |--Index Insert(OBJECT:([tempdb].[dbo].[#Prod_______________________________________________________________________________________________________________000000000114]))	2	2	1	Index Insert	Insert	OBJECT:([tempdb].[dbo].[#Prod_______________________________________________________________________________________________________________000000000114])	NULL	175550	2.75432	0.17555	9	17.5147	NULL	NULL	PLAN_ROW	0	1
175550	1	       |--Sort(ORDER BY:([#Prod_______________________________________________________________________________________________________________000000000114].[iCveProductor] ASC))	2	3	2	Sort	Sort	ORDER BY:([#Prod_______________________________________________________________________________________________________________000000000114].[iCveProductor] ASC)	NULL	175550	0.01126126	14.03792	19	14.58483	[RowRefSrc1006]	NULL	PLAN_ROW	0	1
175550	1	            |--Table Scan(OBJECT:([tempdb].[dbo].[#Prod_______________________________________________________________________________________________________________000000000114]))	2	4	3	Table Scan	Table Scan	OBJECT:([tempdb].[dbo].[#Prod_______________________________________________________________________________________________________________000000000114])	[#Prod_______________________________________________________________________________________________________________000000000114].[iCveProductor], [#Prod_______________________________________________________________________________________________________________000000000114].[iCveEntidadFederativa], [#Prod_______________________________________________________________________________________________________________000000000114].[iCveMunicipio]	175550	0.3423842	0.193262	19	0.5356463	[#Prod_______________________________________________________________________________________________________________000000000114].[iCveProductor], [#Prod_______________________________________________________________________________________________________________000000000114].[iCveEntidadFederativa], [#Prod_______________________________________________________________________________________________________________000000000114].[iCveMunicipio]	NULL	PLAN_ROW	0	1


1019	1	SELECT t.iCveTecnico        INTO #Tec        FROM dbo.PRONAT_Tecnico t WITH (NOLOCK)        WHERE t.iCveEstatusOperacion = 7          AND (@iCveTecnico IS NULL OR t.iCveTecnico = @iCveTecnico)	3	1	0	NULL	NULL	NULL	NULL	1019	NULL	NULL	NULL	0.01947302	NULL	NULL	SELECT INTO	0	NULL
1019	1	  |--Table Insert(OBJECT:([#Tec]), SET:([#Tec].[iCveTecnico] = [Expr1004]))	3	2	1	Table Insert	Insert	OBJECT:([#Tec]), SET:([#Tec].[iCveTecnico] = [Expr1004])	NULL	1019	0.01248842	0.001019	9	0.01947302	NULL	NULL	PLAN_ROW	0	1
0	0	       |--Compute Scalar(DEFINE:([Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Tecnico].[iCveTecnico] as [t].[iCveTecnico],(-7),(0),N'#Tec')))	3	3	2	Compute Scalar	Compute Scalar	DEFINE:([Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Tecnico].[iCveTecnico] as [t].[iCveTecnico],(-7),(0),N'#Tec'))	[Expr1004]=setidentity([admin_PRONAT].[dbo].[PRONAT_Tecnico].[iCveTecnico] as [t].[iCveTecnico],(-7),(0),N'#Tec')	1019	0	0.0001019	11	0.005965603	[Expr1004]	NULL	PLAN_ROW	0	1
1019	1	            |--Index Seek(OBJECT:([admin_PRONAT].[dbo].[PRONAT_Tecnico].[IX_PRONAT_Tecnico_Estatus] AS [t]), SEEK:([t].[iCveEstatusOperacion]=(7)),  WHERE:([@iCveTecnico] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Tecnico].[iCveTecnico] as [t].[iCveTecnico]=[@iCveTecnico]) ORDERED FORWARD)	3	4	3	Index Seek	Index Seek	OBJECT:([admin_PRONAT].[dbo].[PRONAT_Tecnico].[IX_PRONAT_Tecnico_Estatus] AS [t]), SEEK:([t].[iCveEstatusOperacion]=(7)),  WHERE:([@iCveTecnico] IS NULL OR [admin_PRONAT].[dbo].[PRONAT_Tecnico].[iCveTecnico] as [t].[iCveTecnico]=[@iCveTecnico]) ORDERED FORWARD	[t].[iCveTecnico]	1019	0.003892883	0.0012779	11	0.005170783	[t].[iCveTecnico]	NULL	PLAN_ROW	0	1


0	1	insert [#Tec________________________________________________________________________________________________________________000000000115] select * from [#Tec________________________________________________________________________________________________________________000000000115] option (maxdop 1)	4	1	0	NULL	NULL	NULL	NULL	1019	NULL	NULL	NULL	0.04589751	NULL	NULL	INSERT	0	NULL
0	1	  |--Index Insert(OBJECT:([tempdb].[dbo].[#Tec________________________________________________________________________________________________________________000000000115]))	4	2	1	Index Insert	Insert	OBJECT:([tempdb].[dbo].[#Tec________________________________________________________________________________________________________________000000000115])	NULL	1019	0.01248842	0.001019	9	0.04589751	NULL	NULL	PLAN_ROW	0	1
1019	1	       |--Sort(ORDER BY:([#Tec________________________________________________________________________________________________________________000000000115].[iCveTecnico] ASC))	4	3	2	Sort	Sort	ORDER BY:([#Tec________________________________________________________________________________________________________________000000000115].[iCveTecnico] ASC)	NULL	1019	0.01126126	0.01598519	11	0.03239009	[RowRefSrc1006]	NULL	PLAN_ROW	0	1
1019	1	            |--Table Scan(OBJECT:([tempdb].[dbo].[#Tec________________________________________________________________________________________________________________000000000115]))	4	4	3	Table Scan	Table Scan	OBJECT:([tempdb].[dbo].[#Tec________________________________________________________________________________________________________________000000000115])	[#Tec________________________________________________________________________________________________________________000000000115].[iCveTecnico]	1019	0.003865741	0.0012779	11	0.005143641	[#Tec________________________________________________________________________________________________________________000000000115].[iCveTecnico]	NULL	PLAN_ROW	0	1


165798	1	SELECT tp.iCveProductor, tp.iCveTecnico        INTO #Rel        FROM dbo.PRONAT_Tecnico_Productor tp WITH (NOLOCK)        INNER JOIN #Prod ON tp.iCveProductor = #Prod.iCveProductor        INNER JOIN #Tec ON tp.iCveTecnico = #Tec.iCveTecnico        WHERE tp.bActivo = 1	5	1	0	NULL	NULL	NULL	NULL	167455.7	NULL	NULL	NULL	2.060011	NULL	NULL	SELECT INTO	0	NULL
165798	1	  |--Parallelism(Gather Streams)	5	2	1	Parallelism	Gather Streams	NULL	NULL	167455.7	0	0.05471728	9	2.060011	NULL	NULL	PLAN_ROW	1	1
165798	8	       |--Table Insert(OBJECT:([#Rel]), SET:([#Rel].[iCveProductor] = [admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[iCveProductor] as [tp].[iCveProductor],[#Rel].[iCveTecnico] = [admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[iCveTecnico] as [tp].[iCveTecnico]))	5	3	2	Table Insert	Insert	OBJECT:([#Rel]), SET:([#Rel].[iCveProductor] = [admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[iCveProductor] as [tp].[iCveProductor],[#Rel].[iCveTecnico] = [admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[iCveTecnico] as [tp].[iCveTecnico])	NULL	167455.7	0.2593755	0.02093196	9	2.005294	NULL	NULL	PLAN_ROW	1	1
165798	8	            |--Hash Match(Inner Join, HASH:([tp].[iCveProductor])=([#Prod].[iCveProductor]))	5	4	3	Hash Match	Inner Join	HASH:([tp].[iCveProductor])=([#Prod].[iCveProductor])	NULL	167455.7	0	0.4898525	15	1.724986	[tp].[iCveTecnico], [tp].[iCveProductor]	NULL	PLAN_ROW	1	1
165799	8	                 |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([tp].[iCveProductor]))	5	5	4	Parallelism	Repartition Streams	PARTITION COLUMNS:([tp].[iCveProductor])	NULL	167455.7	0	0.09454558	15	0.7897283	[tp].[iCveTecnico], [tp].[iCveProductor]	NULL	PLAN_ROW	1	1
165799	8	                 |    |--Hash Match(Inner Join, HASH:([#Tec].[iCveTecnico])=([tp].[iCveTecnico]))	5	6	5	Hash Match	Inner Join	HASH:([#Tec].[iCveTecnico])=([tp].[iCveTecnico])	NULL	167455.7	0	0.2430267	15	0.6951828	[tp].[iCveTecnico], [tp].[iCveProductor]	NULL	PLAN_ROW	1	1
1019	8	                 |         |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([#Tec].[iCveTecnico]))	5	7	6	Parallelism	Repartition Streams	PARTITION COLUMNS:([#Tec].[iCveTecnico])	NULL	1019	0	0.02880522	11	0.0328307	[#Tec].[iCveTecnico]	NULL	PLAN_ROW	1	1
1019	8	                 |         |    |--Clustered Index Scan(OBJECT:([tempdb].[dbo].[#Tec]))	5	8	7	Clustered Index Scan	Clustered Index Scan	OBJECT:([tempdb].[dbo].[#Tec])	[#Tec].[iCveTecnico]	1019	0.003865741	0.0001597375	11	0.004025478	[#Tec].[iCveTecnico]	NULL	PLAN_ROW	1	1
167410	8	                 |         |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([tp].[iCveTecnico]))	5	9	6	Parallelism	Repartition Streams	PARTITION COLUMNS:([tp].[iCveTecnico])	NULL	167455.7	0	0.09454558	15	0.4193223	[tp].[iCveTecnico], [tp].[iCveProductor]	NULL	PLAN_ROW	1	1
167410	8	                 |              |--Index Seek(OBJECT:([admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[IX_PRONAT_Tecnico_Productor_Optimizado] AS [tp]), SEEK:([tp].[bActivo]=(1)) ORDERED FORWARD)	5	10	9	Index Seek	Index Seek	OBJECT:([admin_PRONAT].[dbo].[PRONAT_Tecnico_Productor].[IX_PRONAT_Tecnico_Productor_Optimizado] AS [tp]), SEEK:([tp].[bActivo]=(1)) ORDERED FORWARD	[tp].[iCveTecnico], [tp].[iCveProductor]	167455.7	0.301732	0.02304479	15	0.3247768	[tp].[iCveTecnico], [tp].[iCveProductor]	NULL	PLAN_ROW	1	1
175550	8	                 |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([#Prod].[iCveProductor]))	5	11	4	Parallelism	Repartition Streams	PARTITION COLUMNS:([#Prod].[iCveProductor])	NULL	175550	0	0.08108271	11	0.4454025	[#Prod].[iCveProductor]	NULL	PLAN_ROW	1	1
175550	8	                      |--Clustered Index Scan(OBJECT:([tempdb].[dbo].[#Prod]))	5	12	11	Clustered Index Scan	Clustered Index Scan	OBJECT:([tempdb].[dbo].[#Prod])	[#Prod].[iCveProductor]	175550	0.340162	0.02415775	11	0.3643198	[#Prod].[iCveProductor]	NULL	PLAN_ROW	1	1


0	1	insert [#Rel________________________________________________________________________________________________________________000000000116] select * from [#Rel________________________________________________________________________________________________________________000000000116] option (maxdop 1)	6	1	0	NULL	NULL	NULL	NULL	165798	NULL	NULL	NULL	15.87331	NULL	NULL	INSERT	0	NULL
0	1	  |--Index Insert(OBJECT:([tempdb].[dbo].[#Rel________________________________________________________________________________________________________________000000000116]))	6	2	1	Index Insert	Insert	OBJECT:([tempdb].[dbo].[#Rel________________________________________________________________________________________________________________000000000116])	NULL	165798	2.054495	0.165798	9	15.87331	NULL	NULL	PLAN_ROW	0	1
165798	1	       |--Sort(ORDER BY:([#Rel________________________________________________________________________________________________________________000000000116].[iCveProductor] ASC, [#Rel________________________________________________________________________________________________________________000000000116].[iCveTecnico] ASC))	6	3	2	Sort	Sort	ORDER BY:([#Rel________________________________________________________________________________________________________________000000000116].[iCveProductor] ASC, [#Rel________________________________________________________________________________________________________________000000000116].[iCveTecnico] ASC)	NULL	165798	0.01126126	13.19535	15	13.65301	[RowRefSrc1006]	NULL	PLAN_ROW	0	1
165798	1	            |--Table Scan(OBJECT:([tempdb].[dbo].[#Rel________________________________________________________________________________________________________________000000000116]))	6	4	3	Table Scan	Table Scan	OBJECT:([tempdb].[dbo].[#Rel________________________________________________________________________________________________________________000000000116])	[#Rel________________________________________________________________________________________________________________000000000116].[iCveProductor], [#Rel________________________________________________________________________________________________________________000000000116].[iCveTecnico]	165798	0.2638657	0.1825348	15	0.4464006	[#Rel________________________________________________________________________________________________________________000000000116].[iCveProductor], [#Rel________________________________________________________________________________________________________________000000000116].[iCveTecnico]	NULL	PLAN_ROW	0	1


155815	1	SELECT pv.iCveProductor,                MAX(pv.dFechaRegistro) AS dUltimaVerificacion,                COUNT(*) AS iTotalVerificaciones        INTO #Ver        FROM dbo.PRONAT_Productor_Verificacion pv WITH (NOLOCK)        WHERE EXISTS (SELECT 1 FROM #Rel WHERE iCveProductor = pv.iCveProductor)        GROUP BY pv.iCveProductor	7	1	0	NULL	NULL	NULL	NULL	160110	NULL	NULL	NULL	2.247072	NULL	NULL	SELECT INTO	0	NULL
155815	1	  |--Parallelism(Gather Streams)	7	2	1	Parallelism	Gather Streams	NULL	NULL	160110	0	0.05356722	9	2.247072	NULL	NULL	PLAN_ROW	1	1
155815	8	       |--Table Insert(OBJECT:([#Ver]), SET:([#Ver].[iCveProductor] = [admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[iCveProductor] as [pv].[iCveProductor],[#Ver].[dUltimaVerificacion] = [Expr1008],[#Ver].[iTotalVerificaciones] = [Expr1009]))	7	3	2	Table Insert	Insert	OBJECT:([#Ver]), SET:([#Ver].[iCveProductor] = [admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[iCveProductor] as [pv].[iCveProductor],[#Ver].[dUltimaVerificacion] = [Expr1008],[#Ver].[iTotalVerificaciones] = [Expr1009])	NULL	160110	0.380074	0.02001375	9	2.193504	NULL	NULL	PLAN_ROW	1	1
0	0	            |--Compute Scalar(DEFINE:([Expr1009]=CONVERT_IMPLICIT(int,[Expr1013],0)))	7	4	3	Compute Scalar	Compute Scalar	DEFINE:([Expr1009]=CONVERT_IMPLICIT(int,[Expr1013],0))	[Expr1009]=CONVERT_IMPLICIT(int,[Expr1013],0)	160110	0	0	23	1.793417	[pv].[iCveProductor], [Expr1008], [Expr1009]	NULL	PLAN_ROW	1	1
155815	8	                 |--Hash Match(Aggregate, HASH:([pv].[iCveProductor]) DEFINE:([Expr1008]=MAX([admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[dFechaRegistro] as [pv].[dFechaRegistro]), [Expr1013]=COUNT(*)))	7	5	4	Hash Match	Aggregate	HASH:([pv].[iCveProductor])	[Expr1008]=MAX([admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[dFechaRegistro] as [pv].[dFechaRegistro]), [Expr1013]=COUNT(*)	160110	0	0.5190708	23	1.793417	[pv].[iCveProductor], [Expr1008], [Expr1013]	NULL	PLAN_ROW	1	1
156585	8	                      |--Hash Match(Right Semi Join, HASH:([#Rel].[iCveProductor])=([pv].[iCveProductor]))	7	6	5	Hash Match	Right Semi Join	HASH:([#Rel].[iCveProductor])=([pv].[iCveProductor])	NULL	161177	0	0.435451	19	1.274346	[pv].[iCveProductor], [pv].[dFechaRegistro]	NULL	PLAN_ROW	1	1
165798	8	                           |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([#Rel].[iCveProductor]))	7	7	6	Parallelism	Repartition Streams	PARTITION COLUMNS:([#Rel].[iCveProductor])	NULL	165798	0	0.07816168	11	0.3618813	[#Rel].[iCveProductor]	NULL	PLAN_ROW	1	1
165798	8	                           |    |--Clustered Index Scan(OBJECT:([tempdb].[dbo].[#Rel]))	7	8	7	Clustered Index Scan	Clustered Index Scan	OBJECT:([tempdb].[dbo].[#Rel])	[#Rel].[iCveProductor]	165798	0.2609028	0.02281685	11	0.2837196	[#Rel].[iCveProductor]	NULL	PLAN_ROW	1	1
161177	8	                           |--Parallelism(Repartition Streams, Hash Partitioning, PARTITION COLUMNS:([pv].[iCveProductor]))	7	9	6	Parallelism	Repartition Streams	PARTITION COLUMNS:([pv].[iCveProductor])	NULL	161177	0	0.09762982	19	0.4770104	[pv].[iCveProductor], [pv].[dFechaRegistro]	NULL	PLAN_ROW	1	1
161177	8	                                |--Index Scan(OBJECT:([admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[IX_PRONAT_Productor_Verificacion_Covering] AS [pv]))	7	10	9	Index Scan	Index Scan	OBJECT:([admin_PRONAT].[dbo].[PRONAT_Productor_Verificacion].[IX_PRONAT_Productor_Verificacion_Covering] AS [pv])	[pv].[iCveProductor], [pv].[dFechaRegistro]	161177	0.3571991	0.02218146	19	0.3793805	[pv].[iCveProductor], [pv].[dFechaRegistro]	NULL	PLAN_ROW	1	1


0	1	insert [#Ver________________________________________________________________________________________________________________000000000117] select * from [#Ver________________________________________________________________________________________________________________000000000117] option (maxdop 1)	8	1	0	NULL	NULL	NULL	NULL	155815	NULL	NULL	NULL	15.99912	NULL	NULL	INSERT	0	NULL
0	1	  |--Index Insert(OBJECT:([tempdb].[dbo].[#Ver________________________________________________________________________________________________________________000000000117]))	8	2	1	Index Insert	Insert	OBJECT:([tempdb].[dbo].[#Ver________________________________________________________________________________________________________________000000000117])	NULL	155815	2.959114	0.155815	9	15.99912	NULL	NULL	PLAN_ROW	0	1
155815	1	       |--Sort(ORDER BY:([#Ver________________________________________________________________________________________________________________000000000117].[iCveProductor] ASC))	8	3	2	Sort	Sort	ORDER BY:([#Ver________________________________________________________________________________________________________________000000000117].[iCveProductor] ASC)	NULL	155815	0.01126126	12.33677	23	12.88419	[RowRefSrc1006]	NULL	PLAN_ROW	0	1
155815	1	            |--Table Scan(OBJECT:([tempdb].[dbo].[#Ver________________________________________________________________________________________________________________000000000117]))	8	4	3	Table Scan	Table Scan	OBJECT:([tempdb].[dbo].[#Ver________________________________________________________________________________________________________________000000000117])	[#Ver________________________________________________________________________________________________________________000000000117].[iCveProductor], [#Ver________________________________________________________________________________________________________________000000000117].[dUltimaVerificacion], [#Ver________________________________________________________________________________________________________________000000000117].[iTotalVerificaciones]	155815	0.3646065	0.1715535	23	0.53616	[#Ver________________________________________________________________________________________________________________000000000117].[iCveProductor], [#Ver________________________________________________________________________________________________________________000000000117].[dUltimaVerificacion], [#Ver________________________________________________________________________________________________________________000000000117].[iTotalVerificaciones]	NULL	PLAN_ROW	0	1


