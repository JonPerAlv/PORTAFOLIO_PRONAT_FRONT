const fs = require('fs');
const path = require('path');

class AngularButtonScanner {
    constructor() {
        this.results = [];
        this.buttonPatterns = [
            /<button[^>]*>/gi,
            /<mat-button[^>]*>/gi,
            /<mat-raised-button[^>]*>/gi,
            /<mat-flat-button[^>]*>/gi,
            /<mat-stroked-button[^>]*>/gi,
            /<mat-fab[^>]*>/gi,
            /<mat-mini-fab[^>]*>/gi,
            /<mat-icon-button[^>]*>/gi
        ];
        
        // Lista ampliada con patrones regex para capturar variaciones
        this.patronesEdicion = [
            // Español - infinitivo y conjugaciones
            /agregar|agrega|agregá/i,
            /añadir|añade|añadí|anadir|anade|anadi/i,
            /editar|edita|editá|editó/i,
            /eliminar|elimina|eliminá|eliminó/i,
            /borrar|borra|borrá|borró/i,
            /crear|crea|creá|creó/i,
            /guardar|guarda|guardá|guardó/i,
            /actualizar|actualiza|actualizá|actualizó/i,
            /modificar|modifica|modificá|modificó/i,
            /remover|remueve|remové|removió/i,
            /quitar|quita|quitá|quitó/i,
            /enviar|envia| enviá| envió/i,
            /aceptar|acepta|aceptá|aceptó/i,
            /asignar|asigna|asignó/i,
            /reasignar|reasigna|reasignó/i,
            /reincorporar|reincorpora|reincorporó/i,
            /validar|valida|validó/i,
            /aprobar|aprueba|aprobó/i,
            /autorizar|autoriza|autorizó/i,
            /rechazar|rechaza|rechazó/i,
            /activar|activa|activó/i,
            /desactivar|desactiva|desactivó/i,
            /habilitar|habilita|habilitó/i,
            /deshabilitar|deshabilita|deshabilitó/i,
            /restaurar|restaura|restauró/i,
            /restablecer|restablece|restableció/i,
            /resetear|resetea|reseteó/i,
            /dar\s+de\s+baja/i,
            /dar\s+de\s+alta/i,
            
            // Inglés
            /save|saves|saving/i,
            /edit|edits|editing/i,
            /delete|deletes|deleting/i,
            /add|adds|adding/i,
            /create|creates|creating/i,
            /update|updates|updating/i,
            /remove|removes|removing/i,
            /submit|submits|submitting/i,
            /assign|assigns|assigning/i,
            /reassign|reassigns|reassigning/i,
            /approve|approves|approving/i,
            /authorize|authorizes|authorizing/i,
            /reject|rejects|rejecting/i,
            /enable|enables|enabling/i,
            /disable|disables|disabling/i,
            /activate|activates|activating/i,
            /deactivate|deactivates|deactivating/i,
            /restore|restores|restoring/i,
            /reset|resets|resetting/i,
            /archive|archives|archiving/i,
            /unarchive|unarchives|unarchiving/i,
            
            // Palabras compuestas y frases comunes
            /guardar\s+cambios/i,
            /aceptar\s+cambios/i,
            /nuevo\s+registro/i,
            /nuevo\s+elemento/i,
            /agregar\s+nuevo/i,
            /editar\s+registro/i,
            /eliminar\s+registro/i
        ];
    }

    // Escanear directorio recursivamente
    scanDirectory(directory) {
        try {
            const items = fs.readdirSync(directory);
            
            for (const item of items) {
                if (item === 'node_modules' || item === '.git') continue;
                
                const fullPath = path.join(directory, item);
                const stat = fs.statSync(fullPath);
                
                if (stat.isDirectory()) {
                    this.scanDirectory(fullPath);
                } else if (this.isAngularFile(fullPath)) {
                    this.scanFile(fullPath);
                }
            }
        } catch (error) {
            console.error(`Error scanning directory ${directory}:`, error.message);
        }
    }

    // Verificar si es un archivo Angular
    isAngularFile(filePath) {
        return filePath.endsWith('.ts') || 
               filePath.endsWith('.html') || 
               filePath.endsWith('.component.ts') ||
               filePath.endsWith('.component.html');
    }

    // Escanear archivo individual
    scanFile(filePath) {
        try {
            const content = fs.readFileSync(filePath, 'utf8');
            const componentName = this.extractComponentName(filePath, content);
            
            // Escanear botones en HTML
            this.buttonPatterns.forEach(pattern => {
                const matches = content.matchAll(pattern);
                
                for (const match of matches) {
                    const buttonHtml = match[0];
                    const buttonInfo = this.extractButtonInfo(buttonHtml, filePath, content);
                    
                    if (buttonInfo) {
                        this.results.push({
                            componente: componentName,
                            texto: buttonInfo.text,
                            id: buttonInfo.id,
                            archivo: filePath,
                            tipo: buttonInfo.type,
                            esClic: buttonInfo.esClic,
                            esSubmit: buttonInfo.esSubmit,
                            funcion: buttonInfo.funcion,
                            botonEdicion: buttonInfo.botonEdicion,
                            patronCoincidente: buttonInfo.patronCoincidente // Nuevo campo para debug
                        });
                    }
                }
            });

            // Buscar botones en strings de TypeScript (para SweetAlert, modales, etc.)
            this.scanTypescriptButtons(content, filePath, componentName);
            
        } catch (error) {
            console.error(`Error scanning file ${filePath}:`, error.message);
        }
    }

    // Extraer nombre del componente
    extractComponentName(filePath, content) {
        // Intentar obtener del decorador @Component
        const componentMatch = content.match(/@Component\s*\(\s*\{[^}]*selector\s*:\s*['"]([^'"]+)['"]/);
        if (componentMatch) {
            return componentMatch[1];
        }
        
        // Si no se encuentra, usar el nombre del archivo
        return path.basename(filePath, path.extname(filePath));
    }

    // Extraer información del botón
    extractButtonInfo(buttonHtml, filePath, fileContent) {
        try {
            // Extraer texto del botón
            let text = '';
            const textMatch = buttonHtml.match(/>([^<]*)</);
            if (textMatch && textMatch[1]) {
                text = textMatch[1].trim();
            }
            
            // Extraer texto de mat-button con contenido interno
            const innerTextMatch = buttonHtml.match(/(?:<mat-button[^>]*>)(.*?)(?:<\/mat-button>)/is);
            if (innerTextMatch && innerTextMatch[1]) {
                const innerContent = innerTextMatch[1].replace(/<[^>]*>/g, '').trim();
                if (innerContent) {
                    text = innerContent;
                }
            }
            
            // Extraer ID
            let id = '';
            const idMatch = buttonHtml.match(/id\s*=\s*['"]([^'"]+)['"]/);
            if (idMatch) {
                id = idMatch[1];
            }
            
            // Determinar tipo de botón
            let type = 'button';
            if (buttonHtml.includes('mat-button')) type = 'mat-button';
            if (buttonHtml.includes('mat-raised-button')) type = 'mat-raised-button';
            if (buttonHtml.includes('mat-flat-button')) type = 'mat-flat-button';
            if (buttonHtml.includes('mat-stroked-button')) type = 'mat-stroked-button';
            if (buttonHtml.includes('mat-fab')) type = 'mat-fab';
            if (buttonHtml.includes('mat-mini-fab')) type = 'mat-mini-fab';
            if (buttonHtml.includes('mat-icon-button')) type = 'mat-icon-button';

            // Detectar eventos y función
            const eventInfo = this.detectarEventosYFuncion(buttonHtml, fileContent, text);
            
            // Verificar si es botón de edición usando regex
            const { esEdicion, patronCoincidente } = this.esBotonEdicionRegex(text, eventInfo.funcion);

            return { 
                text, 
                id, 
                type,
                esClic: eventInfo.esClic,
                esSubmit: eventInfo.esSubmit,
                funcion: eventInfo.funcion,
                botonEdicion: esEdicion,
                patronCoincidente: patronCoincidente
            };
        } catch (error) {
            console.error('Error extracting button info:', error);
            return null;
        }
    }

    // Detectar eventos click, submit y función asociada
    detectarEventosYFuncion(buttonHtml, fileContent, buttonText) {
        let esClic = false;
        let esSubmit = false;
        let funcion = '';

        // Detectar (click)
        const clickMatch = buttonHtml.match(/\(click\)\s*=\s*['"]([^'"]+)['"]|\(click\)\s*=\s*['"]([^'"]+)['"]/);
        if (clickMatch) {
            esClic = true;
            funcion = clickMatch[1] || clickMatch[2] || '';
        }

        // Detectar (submit) en formularios
        const submitMatch = buttonHtml.match(/type\s*=\s*['"]submit['"]/);
        if (submitMatch) {
            esSubmit = true;
        }

        // Buscar función en el archivo TypeScript si no se encontró en el HTML
        if (!funcion && fileContent.endsWith('.ts')) {
            funcion = this.buscarFuncionEnArchivo(fileContent, buttonText);
        }

        // Si no se encontró función específica, intentar inferir por el texto
        if (!funcion) {
            funcion = this.inferirFuncionPorTexto(buttonText);
        }

        return { esClic, esSubmit, funcion };
    }

    // Buscar función relacionada en el archivo TypeScript
    buscarFuncionEnArchivo(fileContent, buttonText) {
        const functionPatterns = [
            // Buscar funciones que contengan el texto del botón
            new RegExp(`(?:${this.escapeRegex(buttonText.toLowerCase())})`, 'i'),
            // Buscar funciones comunes
            /(?:guardar|save|editar|edit|eliminar|delete|agregar|add|crear|create|enviar|submit)/i
        ];

        // Buscar definiciones de funciones
        const functionDefs = fileContent.match(/(\w+)\s*\(\s*[^)]*\s*\)\s*\{/g) || [];
        
        for (const funcDef of functionDefs) {
            const funcNameMatch = funcDef.match(/(\w+)\s*\(/);
            if (funcNameMatch) {
                const funcName = funcNameMatch[1];
                // Verificar si el nombre de la función coincide con patrones del botón
                for (const pattern of functionPatterns) {
                    if (pattern.test(funcName) || pattern.test(buttonText)) {
                        return funcName;
                    }
                }
            }
        }

        return '';
    }

    // Inferir función basada en el texto del botón
    inferirFuncionPorTexto(texto) {
        const textoLower = texto.toLowerCase();
        
        const funcionMap = {
            'guardar': 'guardar()',
            'save': 'guardar()',
            'editar': 'editar()',
            'edit': 'editar()',
            'eliminar': 'eliminar()',
            'delete': 'eliminar()',
            'borrar': 'eliminar()',
            'agregar': 'agregar()',
            'add': 'agregar()',
            'crear': 'crear()',
            'create': 'crear()',
            'enviar': 'enviar()',
            'submit': 'onSubmit()',
            'cancelar': 'cancelar()',
            'cancel': 'cancelar()',
            'cerrar': 'cerrar()',
            'close': 'cerrar()',
            'aceptar': 'aceptar()',
            'ok': 'aceptar()',
            'asignar': 'asignar()',
            'assign': 'asignar()',
            'reasignar': 'reasignar()',
            'reassign': 'reasignar()',
            'reincorporar': 'reincorporar()',
            'validar': 'validar()',
            'approve': 'aprobar()',
            'aprobar': 'aprobar()',
            'authorize': 'autorizar()',
            'autorizar': 'autorizar()',
            'reject': 'rechazar()',
            'rechazar': 'rechazar()',
            'activar': 'activar()',
            'activate': 'activar()',
            'desactivar': 'desactivar()',
            'deactivate': 'desactivar()',
            'habilitar': 'habilitar()',
            'deshabilitar': 'deshabilitar()',
            'restaurar': 'restaurar()',
            'restore': 'restaurar()',
            'reset': 'reset()',
            'resetear': 'reset()',
            'dar de baja': 'darDeBaja()',
            'dar de alta': 'darDeAlta()'
        };

        for (const [key, value] of Object.entries(funcionMap)) {
            if (textoLower.includes(key)) {
                return value;
            }
        }

        return 'función_no_detectada';
    }

    // Verificar si es botón de edición usando regex en texto y función
    esBotonEdicionRegex(texto, funcion) {
        if (!texto && !funcion) {
            return { esEdicion: false, patronCoincidente: '' };
        }

        const textoBuscar = (texto + ' ' + funcion).toLowerCase();
        let patronCoincidente = '';

        // Buscar coincidencias con los patrones de edición
        for (const patron of this.patronesEdicion) {
            if (patron.test(textoBuscar)) {
                patronCoincidente = patron.source;
                return { esEdicion: true, patronCoincidente };
            }
        }

        // Verificar también en la función si contiene palabras clave
        const funcionLower = funcion.toLowerCase();
        const patronesFuncion = [
            /guardar|save/i,
            /editar|edit/i,
            /eliminar|delete/i,
            /agregar|add/i,
            /crear|create/i,
            /actualizar|update/i,
            /asignar|assign/i,
            /reasignar|reassign/i,
            /reincorporar/i,
            /validar|validate/i,
            /aprobar|approve/i,
            /autorizar|authorize/i,
            /rechazar|reject/i,
            /activar|activate/i,
            /desactivar|deactivate/i,
            /habilitar|enable/i,
            /deshabilitar|disable/i,
            /restaurar|restore/i,
            /resetear|reset/i,
            /dar\s*de\s*baja|dar\s*de\s*alta/i
        ];

        for (const patron of patronesFuncion) {
            if (patron.test(funcionLower)) {
                patronCoincidente = `función: ${patron.source}`;
                return { esEdicion: true, patronCoincidente };
            }
        }

        return { esEdicion: false, patronCoincidente: '' };
    }

    // Escapar caracteres especiales para regex
    escapeRegex(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    // Buscar botones en código TypeScript (SweetAlert, modales, etc.)
    scanTypescriptButtons(content, filePath, componentName) {
        const tsButtonPatterns = [
            // SweetAlert
            /Swal\.fire\s*\(\s*\{[^}]*confirmButtonText\s*:\s*['"]([^'"]+)['"][^}]*}/gi,
            /Swal\.fire\s*\(\s*\{[^}]*denyButtonText\s*:\s*['"]([^'"]+)['"][^}]*}/gi,
            /Swal\.fire\s*\(\s*\{[^}]*cancelButtonText\s*:\s*['"]([^'"]+)['"][^}]*}/gi,
            
            // Modales y diálogos
            /(?:buttonText|btnText|label)\s*:\s*['"]([^'"]+)['"]/gi,
            /(?:text|title)\s*:\s*['"]([^'"]+)['"](?=[^}]*onClick|click|action)/gi
        ];

        tsButtonPatterns.forEach(pattern => {
            const matches = content.matchAll(pattern);
            
            for (const match of matches) {
                const buttonText = match[1] || 'Botón TS';
                const { esEdicion, patronCoincidente } = this.esBotonEdicionRegex(buttonText, '');
                const funcion = this.inferirFuncionPorTexto(buttonText);
                
                this.results.push({
                    componente: componentName,
                    texto: buttonText,
                    id: `ts-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    archivo: filePath,
                    tipo: 'typescript-dynamic',
                    esClic: true,
                    esSubmit: false,
                    funcion: funcion,
                    botonEdicion: esEdicion,
                    patronCoincidente: patronCoincidente
                });
            }
        });
    }

    // Guardar resultados
    saveResults() {
        const output = {
            fechaEscaneo: new Date().toISOString(),
            totalBotones: this.results.length,
            botonesEdicion: this.results.filter(b => b.botonEdicion).length,
            botones: this.results
        };

        fs.writeFileSync('src/assets/ListaBotones.json', JSON.stringify(output, null, 2), 'utf8');
        console.log(`✅ Escaneo completado. Se encontraron ${this.results.length} botones.`);
        console.log(`📊 Botones de edición: ${output.botonesEdicion}`);
        console.log('📁 Resultados guardados en: src/assets/ListaBotones.json');
    }

    // Método principal
    scan(projectPath = '.') {
        console.log('🔍 Iniciando escaneo de botones Angular...');
        console.log(`📂 Escaneando: ${path.resolve(projectPath)}`);
        
        this.scanDirectory(projectPath);
        this.saveResults();
        
        // Mostrar resumen
        this.mostrarResumen();
        
        return this.results;
    }

    // Mostrar resumen por consola
    mostrarResumen() {
        const clicCount = this.results.filter(b => b.esClic).length;
        const submitCount = this.results.filter(b => b.esSubmit).length;
        const edicionCount = this.results.filter(b => b.botonEdicion).length;

        console.log('\n📊 RESUMEN DEL ESCANEO:');
        console.log(`🖱️  Botones con click: ${clicCount}`);
        console.log(`📤 Botones submit: ${submitCount}`);
        console.log(`✏️  Botones de edición: ${edicionCount}`);
        
        // Mostrar botones de edición encontrados con sus patrones
        const botonesEdicion = this.results.filter(b => b.botonEdicion);
        if (botonesEdicion.length > 0) {
            console.log('\n📝 BOTONES DE EDICIÓN ENCONTRADOS:');
            botonesEdicion.forEach((boton, index) => {
                console.log(`  ${index + 1}. "${boton.texto}" - ${boton.componente} - ${boton.funcion}`);
                console.log(`     Patrón: ${boton.patronCoincidente}`);
            });
        }

        // Mostrar estadísticas de patrones más comunes
        this.mostrarEstadisticasPatrones();
    }

    // Mostrar estadísticas de patrones de edición encontrados
    mostrarEstadisticasPatrones() {
        const botonesEdicion = this.results.filter(b => b.botonEdicion);
        const patronesCount = {};

        botonesEdicion.forEach(boton => {
            if (boton.patronCoincidente) {
                patronesCount[boton.patronCoincidente] = (patronesCount[boton.patronCoincidente] || 0) + 1;
            }
        });

        if (Object.keys(patronesCount).length > 0) {
            console.log('\n📈 ESTADÍSTICAS DE PATRONES:');
            const patronesOrdenados = Object.entries(patronesCount)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10); // Top 10 patrones

            patronesOrdenados.forEach(([patron, count], index) => {
                console.log(`  ${index + 1}. ${patron}: ${count} botones`);
            });
        }
    }
}

// Uso del scanner
if (require.main === module) {
    const scanner = new AngularButtonScanner();
    
    // Obtener ruta desde argumentos o usar directorio actual
    const projectPath = process.argv[2] || '.';
    
    scanner.scan(projectPath);
}

module.exports = AngularButtonScanner;