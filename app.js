/**
 * PENICILLIUM SP. VIRTUAL BIOTECH LAB - CORE ENGINE
 * Author: Antigravity AI
 * Year: 2026
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // ----------------------------------------------------
    // 1. DATA MODELS & SCIENTIFIC CONSTANTS
    // ----------------------------------------------------
    const SPECIES_DATA = {
        chrysogenum: {
            name: "Penicillium sp. Cepa Y-1",
            pigmentName: "Crisogina (Amarillo)",
            colorHex: "#fbbf24", // Gold
            haloColor: "rgba(251, 191, 36, 0.4)",
            myceliumBg: "radial-gradient(circle, #f8fafc 15%, #cbd5e1 45%, #64748b 80%)",
            exudateBg: "#fbbf24",
            peakWavelength: 390,
            secondaryPeak: 275,
            family: "Alcaloides (Derivado Quinazolínico)",
            rf: {
                HexEtOAc: 0.55,
                ChlMeOH: 0.72,
                Agua: 0.0
            }
        },
        purpurogenum: {
            name: "Penicillium sp. Cepa R-5",
            pigmentName: "Purpurogenona (Rojo carmesí)",
            colorHex: "#ef4444", // Crimson Red
            haloColor: "rgba(239, 68, 68, 0.45)",
            myceliumBg: "radial-gradient(circle, #f8fafc 10%, #94a3b8 35%, #334155 70%)",
            exudateBg: "#ef4444",
            peakWavelength: 505,
            secondaryPeak: 280,
            family: "Azafilonas (Policétidos)",
            rf: {
                HexEtOAc: 0.42,
                ChlMeOH: 0.65,
                Agua: 0.0
            }
        },
        strain_orange: {
            name: "Penicillium sp. Cepa GBPI_P155",
            pigmentName: "Mitorubrinol (Naranja vibrante)",
            colorHex: "#f97316", // Orange
            haloColor: "rgba(249, 115, 22, 0.4)",
            myceliumBg: "radial-gradient(circle, #fafaf9 15%, #d6d3d1 50%, #78716c 85%)",
            exudateBg: "#f97316",
            peakWavelength: 475,
            secondaryPeak: 270,
            family: "Azafilonas (Mitorubrinas)",
            rf: {
                HexEtOAc: 0.68,
                ChlMeOH: 0.81,
                Agua: 0.0
            }
        }
    };

    const SOLVENT_EFFICACY = {
        EtOAc: { name: "Acetato de Etilo", coefficient: 0.95, colorLoss: 1.0 },
        MeOH: { name: "Metanol", coefficient: 0.90, colorLoss: 1.0 },
        H2O: { name: "Agua Destilada", coefficient: 0.15, colorLoss: 0.3 },
        Hex: { name: "n-Hexano", coefficient: 0.05, colorLoss: 0.1 }
    };

    // ----------------------------------------------------
    // 2. STATE MANAGER
    // ----------------------------------------------------
    let state = {
        selectedCepa: 'chrysogenum',
        agarMedio: 'YES',
        temperatura: 25,
        dias: 7,
        
        // Cultivation Yields
        crecimientoMicelial: 0,
        densidadPigmento: 0,
        biomasaCosechada: 0,
        
        // Extraction
        selectedSolvente: 'EtOAc',
        rendimientoExtraccion: 0,
        extractoColorHex: null,
        
        // TLC
        faseMovilTLC: 'HexEtOAc',
        tlcSiembraRealizada: false,
        tlcCorridaRealizada: false,
        selectedTlcBand: null,
        
        // Spectroscopy
        specBlankCalibrated: false,
        specCuvetteLoaded: false,
        specScanPerformed: false,
        
        // Database
        cuadernoEnsayos: []
    };

    // ----------------------------------------------------
    // 3. DOM ELEMENT BINDINGS
    // ----------------------------------------------------
    // Stepper Tabs
    const stepTabs = document.querySelectorAll('.step-tab');
    const panelSections = document.querySelectorAll('.panel-section');

    // Step 1: Cultivo DOM
    const cepaSelect = document.getElementById('cepa-select');
    const tempSlider = document.getElementById('temp-slider');
    const tempVal = document.getElementById('temp-val');
    const diasSlider = document.getElementById('dias-slider');
    const diasVal = document.getElementById('dias-val');
    const btnIncubación = document.getElementById('btn-incubación');
    const btnCosechar = document.getElementById('btn-cosechar');
    const petriAgar = document.getElementById('petri-agar');
    const moldInoculum = document.getElementById('mold-inoculum');
    const pigmentHalo = document.getElementById('pigment-halo');
    
    // Step 1: Stats & Console
    const statCrecimiento = document.getElementById('stat-crecimiento');
    const statPigmento = document.getElementById('stat-pigmento');
    const barCrecimiento = document.getElementById('bar-crecimiento');
    const barPigmento = document.getElementById('bar-pigmento');
    const cultivoStatusDot = document.getElementById('cultivo-status-dot');
    const cultivoStatusText = document.getElementById('cultivo-status-text');
    const cultivoConsole = document.getElementById('cultivo-console');

    // Step 2: Extracción DOM
    const extSummaryCepa = document.getElementById('ext-summary-cepa');
    const extSummaryCrecimiento = document.getElementById('ext-summary-crecimiento');
    const extSummaryBiomasa = document.getElementById('ext-summary-biomasa');
    const btnFiltrar = document.getElementById('btn-filtrar');
    const btnProcederTlc = document.getElementById('btn-proceder-tlc');
    const extStatusDot = document.getElementById('ext-status-dot');
    const extStatusText = document.getElementById('ext-status-text');
    const extConsole = document.getElementById('ext-console');
    const vortexShaker = document.getElementById('vortex-shaker');
    const tubeUpperPhase = document.getElementById('tube-upper-phase');
    const tubeLowerPhase = document.getElementById('tube-lower-phase');
    const labelUpper = document.getElementById('label-upper');
    const extValRendimiento = document.getElementById('ext-val-rendimiento');
    const extColorIndicator = document.getElementById('ext-color-indicator');
    const extColorHex = document.getElementById('ext-color-hex');
    const tabExtraccion = document.getElementById('tab-extraccion');

    // Step 3: Cromatografía DOM
    const tlcSummaryExtracto = document.getElementById('tlc-summary-extracto');
    const tlcSummarySolvente = document.getElementById('tlc-summary-solvente');
    const tlcSummaryConcentracion = document.getElementById('tlc-summary-concentracion');
    const btnSembrarTlc = document.getElementById('btn-sembrar-tlc');
    const btnCorrerTlc = document.getElementById('btn-correr-tlc');
    const btnProcederEspectro = document.getElementById('btn-proceder-espectro');
    const tlcStatusDot = document.getElementById('tlc-status-dot');
    const tlcStatusText = document.getElementById('tlc-status-text');
    const tlcConsole = document.getElementById('tlc-console');
    const solFront = document.getElementById('sol-front');
    const tlcSpotInitial = document.getElementById('tlc-spot-initial');
    const tlcPlateDiv = document.getElementById('tlc-plate-div');
    const chamberPool = document.getElementById('chamber-pool');
    
    // Step 3: Bands DOM
    const bandYellow = document.getElementById('band-yellow');
    const bandOrange = document.getElementById('band-orange');
    const bandRed = document.getElementById('band-red');
    
    // Step 3: Rf Calculations
    const rfActiveBand = document.getElementById('rf-active-band');
    const rfSolutoDist = document.getElementById('rf-soluto-dist');
    const rfFinalVal = document.getElementById('rf-final-val');
    const tabCromatografia = document.getElementById('tab-cromatografia');

    // Step 4: Espectroscopía DOM
    const specSummaryPigmento = document.getElementById('spec-summary-pigmento');
    const specSummarySolvente = document.getElementById('spec-summary-solvente');
    const specSummaryPureza = document.getElementById('spec-summary-pureza');
    const btnSpecBlanco = document.getElementById('btn-spec-blanco');
    const btnSpecMuestra = document.getElementById('btn-spec-muestra');
    const btnSpecScan = document.getElementById('btn-spec-scan');
    const btnGuardarBitacora = document.getElementById('btn-guardar-bitacora');
    const specStatusDot = document.getElementById('spec-status-dot');
    const specStatusText = document.getElementById('spec-status-text');
    const specConsole = document.getElementById('spec-console');
    const cuvetteLiquid = document.getElementById('cuvette-liquid');
    const cuvetteInner = document.getElementById('cuvette-inner');
    const laserBeamIndicator = document.getElementById('laser-beam-indicator');
    const laserBeamAttenuated = document.getElementById('laser-beam-attenuated');
    const specResWavelength = document.getElementById('spec-res-wavelength');
    const specResAbsorbance = document.getElementById('spec-res-absorbance');
    const specResFamily = document.getElementById('spec-res-family');
    const specResultsBox = document.getElementById('spec-results-box');
    const tabEspectroscopia = document.getElementById('tab-espectroscopia');
    
    // Step 5: Bitacora & Galería
    const tableLogsBody = document.getElementById('table-logs-body');
    const btnBorrarBitacora = document.getElementById('btn-borrar-bitacora');
    const uploadZone = document.getElementById('upload-zone');
    const imageUploadInput = document.getElementById('image-upload-input');
    const galleryGrid = document.getElementById('gallery-grid');

    // ----------------------------------------------------
    // 4. STEPPER NAVIGATION LOGIC
    // ----------------------------------------------------
    stepTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const targetId = tab.getAttribute('data-target');
            
            // Check workflow locks
            if (targetId === 'panel-extraccion' && state.biomasaCosechada === 0) {
                alert("🔒 Primero debes cultivar y cosechar tu Penicillium sp. en la incubadora (Paso 1).");
                return;
            }
            if (targetId === 'panel-cromatografia' && state.rendimientoExtraccion === 0) {
                alert("🔒 Primero debes realizar la extracción con solvente de tu cultivo (Paso 2).");
                return;
            }
            if (targetId === 'panel-espectroscopia' && !state.tlcCorridaRealizada) {
                alert("🔒 Primero debes purificar tus pigmentos mediante cromatografía TLC (Paso 3).");
                return;
            }

            // Switch active classes
            stepTabs.forEach(t => t.classList.remove('active'));
            panelSections.forEach(panel => panel.classList.remove('active'));

            tab.classList.add('active');
            const targetPanel = document.getElementById(targetId);
            if (targetPanel) {
                targetPanel.classList.add('active');
                
                // Initialize canvas sketches if gallery is revealed
                if (targetId === 'panel-bitacora') {
                    initGalleryCanvases();
                }
                // Redraw spec chart if spectroscopy panel is opened
                if (targetId === 'panel-espectroscopia' && state.specScanPerformed) {
                    drawSpectroscopyChart();
                }
            }
        });
    });

    // ----------------------------------------------------
    // 5. CULTIVATION MODULE LOGIC (STEP 1)
    // ----------------------------------------------------
    // Slider label updates
    tempSlider.addEventListener('input', (e) => {
        tempVal.innerText = `${e.target.value} °C`;
    });

    diasSlider.addEventListener('input', (e) => {
        diasVal.innerText = `${e.target.value} días`;
    });

    btnIncubación.addEventListener('click', () => {
        state.selectedCepa = cepaSelect.value;
        state.temperatura = parseInt(tempSlider.value);
        state.dias = parseInt(diasSlider.value);
        
        const agarRadio = document.querySelector('input[name="agar-medio"]:checked');
        state.agarMedio = agarRadio ? agarRadio.value : 'YES';

        // 1. Bio-Thermodynamics growth calculation (Ratkowsky Bell Curve + nutritional coefficients)
        let tempFactor = 0;
        const T = state.temperatura;
        
        // Penicillium optimal growth between 20°C and 28°C
        if (T > 5 && T < 37) {
            tempFactor = Math.sin((T - 5) / (32) * Math.PI); // Peak around 21-25°C
        } else {
            tempFactor = 0; // Inactive or thermal denaturalization above 37°C or below 5°C
        }

        // Nutritional factor of selected media
        let nutrientFactor = 1.0;
        let pigmentFactor = 1.0;
        
        if (state.agarMedio === 'YES') {
            nutrientFactor = 1.0;
            pigmentFactor = 1.3; // YES medium is extremely inductive for pigments
        } else if (state.agarMedio === 'PDA') {
            nutrientFactor = 1.1; // Good mycelial growth, standard secondary metabolism
            pigmentFactor = 0.8;
        } else { // Minimal agar
            nutrientFactor = 0.3;
            pigmentFactor = 0.15;
        }

        // Calculate final biological yield
        const durationFactor = Math.min(state.dias / 7.0, 1.0); // maxes out around 7-8 days
        
        const rawGrowth = tempFactor * nutrientFactor * durationFactor * 100;
        const rawPigment = tempFactor * pigmentFactor * durationFactor * 90;

        state.crecimientoMicelial = Math.round(Math.min(Math.max(rawGrowth, 0), 100));
        state.densidadPigmento = Math.round(Math.min(Math.max(rawPigment, 0), 100));
        
        // Biomasa fúngica en gramos frescos
        const baseBiomasa = (state.crecimientoMicelial / 100) * 4.8;
        state.biomasaCosechada = parseFloat(baseBiomasa.toFixed(2));

        // 2. Trigger UI Animations
        btnIncubación.disabled = true;
        cepaSelect.disabled = true;
        tempSlider.disabled = true;
        diasSlider.disabled = true;
        document.querySelectorAll('input[name="agar-medio"]').forEach(el => el.disabled = true);
        
        cultivoStatusDot.className = "pulse-dot yellow";
        cultivoStatusText.innerText = "Cultivando en cámara...";
        cultivoConsole.innerText = `[INCUBADOR]: Calentando cámara a ${state.temperatura}°C. Medio inoculado con esporas de ${SPECIES_DATA[state.selectedCepa].name}...`;

        // Agar background representation (Nutritional tint)
        let agarColor = "radial-gradient(circle, #fcd34d 0%, #d97706 100%)"; // Standard PDA yellow agar
        if (state.agarMedio === 'YES') {
            agarColor = "radial-gradient(circle, #fef08a 0%, #eab308 100%)";
        } else if (state.agarMedio === 'MIN') {
            agarColor = "radial-gradient(circle, #e2e8f0 0%, #cbd5e1 100%)";
        }
        petriAgar.style.background = agarColor;

        // Animate Mold Growth and halo diffusion
        const maxColonySize = (state.crecimientoMicelial / 100) * 160; // Max size 160px
        const maxHaloSize = (state.densidadPigmento / 100) * 220; // Max halo diffusion 220px
        
        setTimeout(() => {
            // Log messages during cultivation
            cultivoConsole.innerText += `\n[FISIOLOGÍA]: Iniciando fase exponencial de crecimiento (log). Se absorben azúcares fúngicos...`;
            
            // Step growth animation
            moldInoculum.style.width = `${maxColonySize}px`;
            moldInoculum.style.height = `${maxColonySize}px`;
            moldInoculum.style.background = SPECIES_DATA[state.selectedCepa].myceliumBg;

            if (state.densidadPigmento > 10) {
                pigmentHalo.style.width = `${maxHaloSize}px`;
                pigmentHalo.style.height = `${maxHaloSize}px`;
                pigmentHalo.style.background = SPECIES_DATA[state.selectedCepa].haloColor;
            }
        }, 300);

        // Timeline completion simulation
        setTimeout(() => {
            // Update stats indicators
            statCrecimiento.innerText = `${state.crecimientoMicelial}%`;
            barCrecimiento.style.width = `${state.crecimientoMicelial}%`;
            statPigmento.innerText = `${state.densidadPigmento}%`;
            barPigmento.style.width = `${state.densidadPigmento}%`;

            if (state.crecimientoMicelial === 0) {
                cultivoStatusDot.className = "pulse-dot red";
                cultivoStatusText.innerText = "Crecimiento fallido";
                cultivoConsole.innerText += `\n[ADVERTENCIA]: Las condiciones térmicas o nutritivas inhibieron el ciclo metabólico. El hongo no logró colonizar la placa.`;
            } else {
                cultivoStatusDot.className = "pulse-dot green";
                cultivoStatusText.innerText = "Simulación finalizada";
                cultivoConsole.innerText += `\n[SISTEMA]: Incubación de ${state.dias} días completada. Cosecha estimada de biomasa: ${state.biomasaCosechada} g.`;
                btnCosechar.disabled = false;
            }
        }, 2200);
    });

    btnCosechar.addEventListener('click', () => {
        // Unlock Extraction parameters
        extSummaryCepa.innerText = SPECIES_DATA[state.selectedCepa].name;
        extSummaryCrecimiento.innerText = `Crecimiento: ${state.crecimientoMicelial}%, Pigmento: ${state.densidadPigmento}%`;
        extSummaryBiomasa.innerText = `${state.biomasaCosechada} g`;
        
        tabExtraccion.classList.add('unlocked');
        
        // Auto navigate to Step 2
        document.getElementById('tab-extraccion').click();
    });

    // ----------------------------------------------------
    // 6. EXTRACTION MODULE LOGIC (STEP 2)
    // ----------------------------------------------------
    btnFiltrar.addEventListener('click', () => {
        const solventRadio = document.querySelector('input[name="solvente-select"]:checked');
        state.selectedSolvente = solventRadio ? solventRadio.value : 'EtOAc';

        // 1. Shaking & sonication animation
        vortexShaker.classList.add('vortex-shaking');
        btnFiltrar.disabled = true;
        document.querySelectorAll('input[name="solvente-select"]').forEach(el => el.disabled = true);
        
        extStatusDot.className = "pulse-dot yellow";
        extStatusText.innerText = "Homogeneizando biomasa...";
        extConsole.innerText = `[EXTRACTOR]: Licuando micelio con micropistilo. Adicionando solvente extractor: ${SOLVENT_EFFICACY[state.selectedSolvente].name}...`;

        setTimeout(() => {
            extConsole.innerText += `\n[CENTRIFUGA]: Agitando a 4000 rpm durante 10 minutos. Separando residuos fúngicos celulares...`;
        }, 1000);

        setTimeout(() => {
            // Stop shaking
            vortexShaker.classList.remove('vortex-shaking');
            
            // 2. Physical solubility equation: yield depends on density and solvent polarity match
            const solData = SOLVENT_EFFICACY[state.selectedSolvente];
            const rawYield = (state.densidadPigmento / 100) * solData.coefficient * 100;
            state.rendimientoExtraccion = parseFloat(rawYield.toFixed(2));

            // Phase separation graphics
            // Upper layer takes the color of the extracted pigment
            let solventColor = "rgba(255, 255, 255, 0.05)"; // transparent if failed
            let finalColorHex = "#Ninguno";
            
            if (state.rendimientoExtraccion > 5) {
                const pigmentHex = SPECIES_DATA[state.selectedCepa].colorHex;
                finalColorHex = pigmentHex;
                
                // Attenuate transparency based on yield and water/hexane solubility loss
                const transparency = (state.rendimientoExtraccion / 100) * solData.colorLoss;
                solventColor = hexToRGBA(pigmentHex, Math.max(transparency, 0.15));
            }
            
            state.extractoColorHex = finalColorHex;

            tubeUpperPhase.style.height = "50%";
            tubeUpperPhase.style.background = solventColor;
            labelUpper.innerText = `Fase Orgánica: ${state.selectedSolvente}`;
            labelUpper.style.color = "#ffffff";
            
            tubeLowerPhase.style.height = "25%";
            tubeLowerPhase.style.background = "#334155"; // solid precipitate

            // Update stats
            extValRendimiento.innerText = `${state.rendimientoExtraccion} %`;
            extColorIndicator.style.background = finalColorHex === "#Ninguno" ? "transparent" : finalColorHex;
            extColorHex.innerText = finalColorHex;

            // Diagnostic feedback based on scientific physics
            extStatusDot.className = "pulse-dot green";
            extStatusText.innerText = "Extracción completada";
            extConsole.innerText += `\n[ANALIZADOR]: Rendimiento físico del extracto: ${state.rendimientoExtraccion}%.`;
            
            if (state.selectedSolvente === 'H2O' || state.selectedSolvente === 'Hex') {
                extConsole.innerText += `\n[FISICOQUÍMICA]: Se observa muy baja extracción por desajuste de polaridad molar (${solData.name}). Las azafilonas son hidrófobas.`;
            } else {
                extConsole.innerText += `\n[FISICOQUÍMICA]: Extracción óptima mella de enlaces. Pigmento recuperado solubilizado en fase líquida superior.`;
            }

            btnProcederTlc.disabled = false;
        }, 2500);
    });

    btnProcederTlc.addEventListener('click', () => {
        // Feed TLC summary box
        tlcSummaryExtracto.innerText = SPECIES_DATA[state.selectedCepa].pigmentName;
        tlcSummarySolvente.innerText = SOLVENT_EFFICACY[state.selectedSolvente].name;
        
        // Mapped concentration: proportional to extraction yield
        const conc = (state.rendimientoExtraccion / 100) * 1.5;
        tlcSummaryConcentracion.innerText = `${conc.toFixed(2)} mg/mL`;

        tabCromatografia.classList.add('unlocked');
        document.getElementById('tab-cromatografia').click();
    });

    // ----------------------------------------------------
    // 7. CHROMATOGRAPHY (TLC) LOGIC (STEP 3)
    // ----------------------------------------------------
    btnSembrarTlc.addEventListener('click', () => {
        state.tlcSiembraRealizada = true;
        
        // Spot appears at origin point
        tlcSpotInitial.style.display = "block";
        
        // Color spot has the extracted color
        const spotColor = state.extractoColorHex === "#Ninguno" ? "#94a3b8" : state.extractoColorHex;
        tlcSpotInitial.style.background = spotColor;
        
        btnSembrarTlc.disabled = true;
        btnCorrerTlc.disabled = false;
        
        tlcStatusDot.className = "pulse-dot yellow";
        tlcStatusText.innerText = "Muestra sembrada";
        tlcConsole.innerText = `[TLC]: Muestra depositada en la línea de origen mediante capilar de cuarzo. Solvente evaporado. Colocar placa en cámara de corrida...`;
    });

    btnCorrerTlc.addEventListener('click', () => {
        const fmRadio = document.querySelector('input[name="fase-movil"]:checked');
        state.faseMovilTLC = fmRadio ? fmRadio.value : 'HexEtOAc';

        btnCorrerTlc.disabled = true;
        document.querySelectorAll('input[name="fase-movil"]').forEach(el => el.disabled = true);

        tlcStatusDot.className = "pulse-dot cyan";
        tlcStatusText.innerText = "Elución en curso...";
        tlcConsole.innerText = `[TLC]: Placa sumergida. Fase móvil eluyendo hacia arriba por capilaridad...`;

        // Visual solvent pool height increase slightly
        chamberPool.style.height = "24px";
        
        // Rise solvent front line and bands
        solFront.style.display = "block";
        let heightPercent = 12; // starts at bottom baseline (approx 12%)
        const maxFrontPercent = 88; // ends at top front (approx 88%)
        
        // Band separation constants
        const cepa = state.selectedCepa;
        const fm = state.faseMovilTLC;
        
        // Scientific Rf mapping from database
        const targetRf = SPECIES_DATA[cepa].rf[fm];

        // Animate solvent rising dynamically
        const runTlcAnimation = () => {
            if (heightPercent < maxFrontPercent) {
                heightPercent += 0.8;
                solFront.style.bottom = `${heightPercent}%`;
                
                // Move spotted origin compound as elution occurs
                // If Rf is > 0, bands split from origin
                if (targetRf > 0.05 && state.rendimientoExtraccion > 5) {
                    const currentRfHeight = 12 + (heightPercent - 12) * targetRf;
                    
                    // Show correct bands depending on species
                    if (cepa === 'chrysogenum') {
                        bandYellow.style.display = "block";
                        bandYellow.style.bottom = `${currentRfHeight}%`;
                    } else if (cepa === 'purpurogenum') {
                        bandRed.style.display = "block";
                        bandRed.style.bottom = `${currentRfHeight}%`;
                        
                        // Fungal purpurogenum extracts also contain yellow/orange intermediate azafilones
                        if (heightPercent > 35) {
                            bandYellow.style.display = "block";
                            // Yellow moves faster (higher Rf)
                            bandYellow.style.bottom = `${12 + (heightPercent - 12) * (targetRf * 1.25)}%`;
                        }
                    } else if (cepa === 'strain_orange') {
                        bandOrange.style.display = "block";
                        bandOrange.style.bottom = `${currentRfHeight}%`;
                        
                        if (heightPercent > 40) {
                            bandYellow.style.display = "block";
                            bandYellow.style.bottom = `${12 + (heightPercent - 12) * (targetRf * 1.15)}%`;
                        }
                    }
                }
                
                requestAnimationFrame(runTlcAnimation);
            } else {
                // Animation finishes
                state.tlcCorridaRealizada = true;
                tlcStatusDot.className = "pulse-dot green";
                tlcStatusText.innerText = "Corrida finalizada";
                tlcConsole.innerText += `\n[TLC]: Frente del solvente completado a 8.00 cm. Retirar placa y revelar.`;
                
                // Turn original spot transparent (as it migrated)
                if (targetRf > 0.05 && state.rendimientoExtraccion > 5) {
                    tlcSpotInitial.style.opacity = "0.2";
                }

                btnProcederEspectro.disabled = false;
                
                // Select first band automatically to instruct user
                if (cepa === 'chrysogenum') {
                    selectTlcBand(bandYellow, "Banda Amarilla (Crisogina)", targetRf);
                } else if (cepa === 'purpurogenum') {
                    selectTlcBand(bandRed, "Banda Roja Principal (Purpurogenona)", targetRf);
                } else {
                    selectTlcBand(bandOrange, "Banda Naranja Principal (Mitorubrina)", targetRf);
                }
            }
        };

        // Start loop after short delay
        setTimeout(runTlcAnimation, 500);
    });

    // Interactive band clicking to calculate Rf
    const selectTlcBand = (bandElement, name, rf) => {
        // Deselect others
        document.querySelectorAll('.tlc-spot-band').forEach(el => el.classList.remove('selected'));
        
        state.selectedTlcBand = name;
        bandElement.classList.add('selected');

        // Draw calculation variables on-screen
        const solFrontDist = 8.00; // cm
        const solutoDist = solFrontDist * rf;

        rfActiveBand.innerText = name;
        rfSolutoDist.innerText = `${solutoDist.toFixed(2)} cm`;
        rfFinalVal.innerText = rf.toFixed(2);
        
        // Visual text details
        tlcConsole.innerText = `[TLC CALCULADOR]: Banda seleccionada: "${name}". Distancia recorrida: ${solutoDist.toFixed(2)} cm. Factor Rf = ${rf.toFixed(2)}.`;
    };

    bandYellow.addEventListener('click', () => {
        const rf = SPECIES_DATA[state.selectedCepa].rf[state.faseMovilTLC];
        // Yellow intermediate moves slightly faster in mixture
        const adjustedRf = state.selectedCepa === 'chrysogenum' ? rf : rf * 1.25;
        selectTlcBand(bandYellow, "Banda Amarilla (Fracción Crisogina)", Math.min(adjustedRf, 0.98));
    });
    bandOrange.addEventListener('click', () => {
        const rf = SPECIES_DATA[state.selectedCepa].rf[state.faseMovilTLC];
        selectTlcBand(bandOrange, "Banda Naranja (Fracción Mitorubrinol)", rf);
    });
    bandRed.addEventListener('click', () => {
        const rf = SPECIES_DATA[state.selectedCepa].rf[state.faseMovilTLC];
        selectTlcBand(bandRed, "Banda Roja (Fracción Azafilona R)", rf);
    });

    btnProcederEspectro.addEventListener('click', () => {
        // Feed Spectroscopy parameters
        specSummaryPigmento.innerText = state.selectedTlcBand || "Extracto Purificado de Penicillium";
        specSummarySolvente.innerText = SOLVENT_EFFICACY[state.selectedSolvente].name;
        
        // Purity score based on TLC solvent system
        let purity = 95;
        if (state.faseMovilTLC === 'Agua') {
            purity = 20; // No separation
        } else if (state.faseMovilTLC === 'ChlMeOH') {
            purity = 75; // Mixed bands due to fast elution
        }
        specSummaryPureza.innerText = `${purity}% (Fase TLC: ${state.faseMovilTLC})`;

        tabEspectroscopia.classList.add('unlocked');
        document.getElementById('tab-espectroscopia').click();
    });

    // ----------------------------------------------------
    // 8. SPECTROSCOPY MODULE LOGIC (STEP 4)
    // ----------------------------------------------------
    // Blank cuvette calibrator
    btnSpecBlanco.addEventListener('click', () => {
        state.specBlankCalibrated = true;
        btnSpecBlanco.disabled = true;
        btnSpecMuestra.disabled = false;
        
        specStatusDot.className = "pulse-dot yellow";
        specStatusText.innerText = "Calibrado con Blanco";
        specConsole.innerText = `[ESPECTRÓMETRO]: Blanco de disolvente calibrado. Transmitancia fijada a 100.0% (Absorbancia = 0.000). Retira el blanco y coloca la muestra purificada de Penicillium.`;
    });

    btnSpecMuestra.addEventListener('click', () => {
        state.specCuvetteLoaded = true;
        btnSpecMuestra.disabled = true;
        btnSpecScan.disabled = false;

        // Reveal Cuvette graphic
        cuvetteInner.style.display = "flex";
        
        // Tint liquid upper based on chromatography purity and original extraction color
        const specColor = state.extractoColorHex === "#Ninguno" ? "transparent" : state.extractoColorHex;
        cuvetteLiquid.style.background = hexToRGBA(specColor, 0.7);

        specStatusDot.className = "pulse-dot purple";
        specStatusText.innerText = "Cargada Muestra";
        specConsole.innerText = `[ESPECTRÓMETRO]: Cubeta de cuarzo de 1 cm insertada en el paso óptico. Detector óptico alineado. Listo para iniciar escaneo espectral de 300 nm a 700 nm.`;
    });

    // Core UV-Vis laser sweep and chart plotting
    btnSpecScan.addEventListener('click', () => {
        btnSpecScan.disabled = true;
        
        specStatusDot.className = "pulse-dot cyan";
        specStatusText.innerText = "Escaneando longitudes...";
        specConsole.innerText = `[ESPECTRÓMETRO]: Iniciando barrido monocromático de rejilla de difracción visible ($300\text{ - }700\text{ nm}$)...`;

        // Activate glowing sweep beam
        laserBeamIndicator.classList.add('sweeping');
        laserBeamAttenuated.classList.add('sweeping');

        // Draw graph point by point
        state.specScanPerformed = true;
        drawSpectroscopyChart(true); // Animate chart drawing
    });

    btnGuardarBitacora.addEventListener('click', () => {
        // Save current experiment to state and local storage
        const timestamp = new Date().toLocaleString('es-ES');
        const cepa = SPECIES_DATA[state.selectedCepa].name;
        const medio = state.agarMedio;
        const solvente = state.selectedSolvente;
        const rf = rfFinalVal.innerText;
        const peak = `${SPECIES_DATA[state.selectedCepa].peakWavelength} nm`;

        const logEntry = {
            timestamp,
            cepa,
            medio,
            solvente,
            rf,
            peak
        };

        state.cuadernoEnsayos.push(logEntry);
        saveLogsToLocalStorage();
        renderLogTable();

        alert("📝 ¡Felicidades! Resultados del ensayo registrados con éxito en la Bitácora de Laboratorio.");
        btnGuardarBitacora.disabled = true;
    });

    // Physics Wavelength color translation for the laser beam
    const getWavelengthColor = (wl) => {
        if (wl >= 380 && wl < 440) return "#8b5cf6"; // Violet
        if (wl >= 440 && wl < 485) return "#3b82f6"; // Blue
        if (wl >= 485 && wl < 500) return "#06b6d4"; // Cyan
        if (wl >= 500 && wl < 565) return "#10b981"; // Green
        if (wl >= 565 && wl < 590) return "#eab308"; // Yellow
        if (wl >= 590 && wl < 625) return "#f97316"; // Orange
        if (wl >= 625 && wl <= 700) return "#ef4444"; // Red
        return "#c084fc"; // UV ultraviolet color
    };

    // Spectroscopy Mathematical simulation using HTML5 Canvas Chart
    const drawSpectroscopyChart = (animate = false) => {
        const canvas = document.getElementById('canvas-espectro');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        
        // Fit canvas to element size
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * window.devicePixelRatio;
        canvas.height = rect.height * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

        const width = rect.width;
        const height = rect.height;

        // Clear
        ctx.clearRect(0, 0, width, height);

        // Chart padding
        const padLeft = 40;
        const padRight = 20;
        const padTop = 15;
        const padBottom = 30;

        const chartWidth = width - padLeft - padRight;
        const chartHeight = height - padTop - padBottom;

        // Grid lines drawing
        ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
        ctx.lineWidth = 1;
        
        // Vertical lines (Wavelength grid)
        const wavelengths = [300, 350, 400, 450, 500, 550, 600, 650, 700];
        wavelengths.forEach(wl => {
            const x = padLeft + ((wl - 300) / 400) * chartWidth;
            ctx.beginPath();
            ctx.moveTo(x, padTop);
            ctx.lineTo(x, padTop + chartHeight);
            ctx.stroke();

            // Text tick labels
            ctx.fillStyle = "#94a3b8";
            ctx.font = "8px 'JetBrains Mono', monospace";
            ctx.textAlign = "center";
            ctx.fillText(`${wl}`, x, padTop + chartHeight + 14);
        });

        // Horizontal lines (Absorbance grid)
        const absorbances = [0.0, 0.5, 1.0, 1.5, 2.0];
        absorbances.forEach(abs => {
            const y = padTop + chartHeight - (abs / 2.0) * chartHeight;
            ctx.beginPath();
            ctx.moveTo(padLeft, y);
            ctx.lineTo(padLeft + chartWidth, y);
            ctx.stroke();

            // Tick labels
            ctx.fillStyle = "#94a3b8";
            ctx.font = "8px 'JetBrains Mono', monospace";
            ctx.textAlign = "right";
            ctx.fillText(abs.toFixed(1), padLeft - 8, y + 3);
        });

        // Axes titles
        ctx.fillStyle = "#cbd5e1";
        ctx.font = "bold 9px 'Outfit', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Longitud de Onda (nm)", padLeft + chartWidth / 2, height - 2);

        ctx.save();
        ctx.translate(10, padTop + chartHeight / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText("Absorbancia (Abs)", 0, 0);
        ctx.restore();

        // Calculate math values based on scientific profiles
        const cepa = state.selectedCepa;
        const peak = SPECIES_DATA[cepa].peakWavelength;
        const secPeak = SPECIES_DATA[cepa].secondaryPeak;
        
        // Purity coefficient based on extraction solvent and chromatography success
        const purityScale = state.rendimientoExtraccion / 100.0;
        
        // Gaussian absorbance curve equation
        const getAbs = (wl) => {
            if (purityScale < 0.05) return 0.02 + Math.random() * 0.01; // water/hexane flat lines
            
            // Peak A (Major visible peak)
            const amplitude1 = 1.6 * purityScale;
            const sigma1 = 30; // Peak width standard deviation
            const g1 = amplitude1 * Math.exp(-Math.pow(wl - peak, 2) / (2 * Math.pow(sigma1, 2)));

            // Peak B (Secondary UV peak, proteins/PKS nucleic leftovers)
            const amplitude2 = 0.8 * purityScale;
            const sigma2 = 25;
            const g2 = amplitude2 * Math.exp(-Math.pow(wl - secPeak, 2) / (2 * Math.pow(sigma2, 2)));

            // Baseline light scattering (Rayleigh noise)
            const scattering = 0.15 * Math.pow(400 / wl, 4);

            return Math.min(g1 + g2 + scattering + 0.04, 2.0);
        };

        // Draw points loop
        const points = [];
        for (let wl = 300; wl <= 700; wl += 2) {
            const x = padLeft + ((wl - 300) / 400) * chartWidth;
            const abs = getAbs(wl);
            const y = padTop + chartHeight - (abs / 2.0) * chartHeight;
            points.push({ x, y, wl, abs });
        }

        // Animate Scan drawing sweep
        if (animate) {
            let index = 0;
            const drawInterval = setInterval(() => {
                if (index < points.length) {
                    const slice = points.slice(0, index + 1);
                    
                    // Redraw grid first
                    ctx.clearRect(padLeft, padTop, chartWidth, chartHeight);
                    
                    // Re-draw background lines
                    ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
                    wavelengths.forEach(wl => {
                        const x = padLeft + ((wl - 300) / 400) * chartWidth;
                        ctx.beginPath();
                        ctx.moveTo(x, padTop);
                        ctx.lineTo(x, padTop + chartHeight);
                        ctx.stroke();
                    });
                    absorbances.forEach(abs => {
                        const y = padTop + chartHeight - (abs / 2.0) * chartHeight;
                        ctx.beginPath();
                        ctx.moveTo(padLeft, y);
                        ctx.lineTo(padLeft + chartWidth, y);
                        ctx.stroke();
                    });

                    // Draw curve line
                    ctx.strokeStyle = "rgba(236, 72, 153, 0.85)";
                    ctx.lineWidth = 2.5;
                    ctx.shadowColor = "rgba(236, 72, 153, 0.4)";
                    ctx.shadowBlur = 6;
                    ctx.beginPath();
                    ctx.moveTo(slice[0].x, slice[0].y);
                    for (let i = 1; i < slice.length; i++) {
                        ctx.lineTo(slice[i].x, slice[i].y);
                    }
                    ctx.stroke();
                    ctx.shadowBlur = 0; // reset

                    // Draw gradient fill area
                    const grad = ctx.createLinearGradient(0, padTop, 0, padTop + chartHeight);
                    grad.addColorStop(0, "rgba(236, 72, 153, 0.25)");
                    grad.addColorStop(1, "rgba(236, 72, 153, 0.0)");
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.moveTo(slice[0].x, padTop + chartHeight);
                    for (let i = 0; i < slice.length; i++) {
                        ctx.lineTo(slice[i].x, slice[i].y);
                    }
                    ctx.lineTo(slice[slice.length - 1].x, padTop + chartHeight);
                    ctx.closePath();
                    ctx.fill();

                    // Dynamically update sweeping laser beam color
                    const currentWL = slice[slice.length - 1].wl;
                    const lColor = getWavelengthColor(currentWL);
                    
                    laserBeamIndicator.style.color = lColor;
                    laserBeamAttenuated.style.color = lColor;
                    
                    // Wavelength monitor
                    specConsole.innerText = `[SCANNER]: Registrando longitud de onda: ${currentWL} nm. Absorbancia medida: ${slice[slice.length - 1].abs.toFixed(3)} Abs.`;

                    index += 2;
                } else {
                    clearInterval(drawInterval);
                    
                    // Barrido completado
                    laserBeamIndicator.classList.remove('sweeping');
                    laserBeamAttenuated.classList.remove('sweeping');

                    specStatusDot.className = "pulse-dot green";
                    specStatusText.innerText = "Escaneo Exitoso";

                    // Retrieve exact peak data
                    const peakAbsVal = getAbs(peak);
                    
                    specConsole.innerText = `[ESPECTRÓMETRO]: Escaneo completado. Pico principal detectado a ${peak} nm (Abs = ${peakAbsVal.toFixed(3)}).`;
                    specResWavelength.innerText = `${peak} nm`;
                    specResAbsorbance.innerText = `${peakAbsVal.toFixed(3)} Abs`;
                    specResFamily.innerText = SPECIES_DATA[cepa].family;
                    
                    // Reveal results
                    specResultsBox.style.display = "grid";
                    btnGuardarBitacora.disabled = false;
                }
            }, 25);
        } else {
            // Draw immediately without animation
            ctx.strokeStyle = "rgba(236, 72, 153, 0.85)";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.stroke();

            const grad = ctx.createLinearGradient(0, padTop, 0, padTop + chartHeight);
            grad.addColorStop(0, "rgba(236, 72, 153, 0.2)");
            grad.addColorStop(1, "rgba(236, 72, 153, 0.0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.moveTo(points[0].x, padTop + chartHeight);
            for (let i = 0; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.lineTo(points[points.length - 1].x, padTop + chartHeight);
            ctx.closePath();
            ctx.fill();

            // Highlight Peak on static chart
            const peakX = padLeft + ((peak - 300) / 400) * chartWidth;
            const peakY = padTop + chartHeight - (getAbs(peak) / 2.0) * chartHeight;
            
            ctx.fillStyle = varColor('--pigment-yellow');
            ctx.beginPath();
            ctx.arc(peakX, peakY, 4, 0, Math.PI * 2);
            ctx.fill();
        }
    };

    // Helper functions
    const hexToRGBA = (hex, alpha) => {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const varColor = (cssVar) => {
        return getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
    };

    // ----------------------------------------------------
    // 9. NOTEBOOK DATABASE LOGIC (STEP 5)
    // ----------------------------------------------------
    const saveLogsToLocalStorage = () => {
        localStorage.setItem('penicillium_lab_logs', JSON.stringify(state.cuadernoEnsayos));
    };

    const loadLogsFromLocalStorage = () => {
        const data = localStorage.getItem('penicillium_lab_logs');
        if (data) {
            state.cuadernoEnsayos = JSON.parse(data);
        }
    };

    const renderLogTable = () => {
        if (state.cuadernoEnsayos.length === 0) {
            tableLogsBody.innerHTML = `
                <tr class="empty-row-placeholder">
                    <td colspan="7"><i class="fa-solid fa-folder-open"></i> Aún no has registrado ensayos. Completa una simulación y haz clic en "Registrar Resultados".</td>
                </tr>
            `;
            return;
        }

        tableLogsBody.innerHTML = '';
        state.cuadernoEnsayos.forEach((log, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="font-mono">${log.timestamp}</td>
                <td><strong>${log.cepa}</strong></td>
                <td><span class="badge-scientific" style="padding:2px 8px; font-size:10px;">Agar ${log.medio}</span></td>
                <td>${log.solvente}</td>
                <td class="font-mono text-cyan">${log.rf}</td>
                <td class="font-mono text-pink">${log.peak}</td>
                <td>
                    <button class="btn-row-action btn-descargar" data-index="${index}">
                        <i class="fa-solid fa-file-arrow-down"></i> Informe
                    </button>
                </td>
            `;
            tableLogsBody.appendChild(tr);
        });

        // Bind download report action
        document.querySelectorAll('.btn-descargar').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = btn.getAttribute('data-index');
                downloadTextReport(state.cuadernoEnsayos[idx]);
            });
        });
    };

    const downloadTextReport = (log) => {
        const text = `==========================================================
REPORTE VIRTUAL DE ENSAYO CIENTÍFICO - PENICILLIUM SP. LAB
==========================================================
Fecha del Ensayo      : ${log.timestamp}
Cepa de Estudio       : ${log.cepa}
Medio de Cultivo      : Agar ${log.medio}
Solvente de Extracción : ${log.solvente}
Cromatografía Rf (TLC): ${log.rf}
Pico Espectral (UV-Vis): ${log.peak}

Fundamento y Conclusión:
La separación cromatográfica en placa de sílice reveló la elución
con factor de retención (Rf) característico. El escaneo óptico
espectroscópico UV-Vis verificó la absorción cuántica molecular con
máxima absorbancia en ${log.peak}, correspondiente a los enlaces conjugados
carbono-carbono policétidos producidos biológicamente.

Simulador de Fisiología Fúngica Virtual. Criterio Científico Basado
en Sardaryan et al. (2004) & Mapari et al. (2009).
==========================================================`;
        
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Reporte_${log.cepa.replace(/\s+/g, '_')}_TLC.txt`;
        link.click();
    };

    btnBorrarBitacora.addEventListener('click', () => {
        if (confirm("⚠️ ¿Estás seguro de que deseas eliminar todo el historial de la bitácora de ensayos?")) {
            state.cuadernoEnsayos = [];
            saveLogsToLocalStorage();
            renderLogTable();
        }
    });

    // ----------------------------------------------------
    // 10. PRE-LOADED LABORATORY IMAGES DRAWINGS (CANVAS)
    // ----------------------------------------------------
    const initGalleryCanvases = () => {
        // 1. Draw mold culture petri dish on pre-img-culture canvas
        const canvasA = document.getElementById('pre-img-culture');
        if (canvasA) {
            const ctx = canvasA.getContext('2d');
            const w = canvasA.width;
            const h = canvasA.height;
            ctx.clearRect(0,0,w,h);
            
            // Draw petri plate background
            ctx.fillStyle = "#0c0f13";
            ctx.fillRect(0, 0, w, h);
            
            // Glass rim
            ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(w/2, h/2, 90, 0, Math.PI * 2);
            ctx.stroke();

            // Agar layer
            ctx.fillStyle = "#ca8a04"; // golden yellow
            ctx.beginPath();
            ctx.arc(w/2, h/2, 86, 0, Math.PI * 2);
            ctx.fill();

            // Diffused pigment halo
            const haloGrad = ctx.createRadialGradient(w/2, h/2, 5, w/2, h/2, 80);
            haloGrad.addColorStop(0, "rgba(239, 68, 68, 0.6)"); // red exudate
            haloGrad.addColorStop(0.5, "rgba(249, 115, 22, 0.4)");
            haloGrad.addColorStop(1, "rgba(202, 138, 4, 0)");
            ctx.fillStyle = haloGrad;
            ctx.beginPath();
            ctx.arc(w/2, h/2, 80, 0, Math.PI * 2);
            ctx.fill();

            // Fungal colony mold center
            const colonyGrad = ctx.createRadialGradient(w/2, h/2, 2, w/2, h/2, 45);
            colonyGrad.addColorStop(0, "#f8fafc"); // white growing front
            colonyGrad.addColorStop(0.3, "#cbd5e1");
            colonyGrad.addColorStop(0.7, "#1e3a8a"); // bluish-green sporing center
            colonyGrad.addColorStop(1, "#172554");
            ctx.fillStyle = colonyGrad;
            ctx.beginPath();
            ctx.arc(w/2, h/2, 45, 0, Math.PI * 2);
            ctx.fill();
        }

        // 2. Draw Microscope Conidiophores chains on pre-img-microscope canvas
        const canvasB = document.getElementById('pre-img-microscope');
        if (canvasB) {
            const ctx = canvasB.getContext('2d');
            const w = canvasB.width;
            const h = canvasB.height;
            ctx.clearRect(0,0,w,h);

            // Staining microscope field of view background (bright electric blue)
            ctx.fillStyle = "#0f172a";
            ctx.fillRect(0, 0, w, h);

            // Circular boundary light
            const lightGrad = ctx.createRadialGradient(w/2, h/2, 20, w/2, h/2, 120);
            lightGrad.addColorStop(0, "#1e3a8a");
            lightGrad.addColorStop(1, "#020617");
            ctx.fillStyle = lightGrad;
            ctx.fillRect(0,0,w,h);

            // Draw conidiophore brush branch structures
            ctx.strokeStyle = "#38bdf8"; // Light cyan stained cells
            ctx.lineWidth = 3;
            ctx.lineCap = "round";

            // Main stipes (stems)
            ctx.beginPath();
            ctx.moveTo(w/2 - 20, h);
            ctx.lineTo(w/2 - 10, h - 80);
            ctx.stroke();

            // Branches (Metulae)
            ctx.beginPath();
            ctx.moveTo(w/2 - 10, h - 80);
            ctx.lineTo(w/2 - 30, h - 110);
            ctx.moveTo(w/2 - 10, h - 80);
            ctx.lineTo(w/2 + 10, h - 115);
            ctx.moveTo(w/2 - 10, h - 80);
            ctx.lineTo(w/2 - 5, h - 120);
            ctx.stroke();

            // Phialides (flasks)
            ctx.lineWidth = 2;
            const phialides = [
                {x1: w/2 - 30, y1: h - 110, x2: w/2 - 40, y2: h - 130},
                {x1: w/2 - 30, y1: h - 110, x2: w/2 - 28, y2: h - 132},
                {x1: w/2 - 5, y1: h - 120, x2: w/2 - 10, y2: h - 145},
                {x1: w/2 - 5, y1: h - 120, x2: w/2 + 2, y2: h - 146},
                {x1: w/2 + 10, y1: h - 115, x2: w/2 + 5, y2: h - 138},
                {x1: w/2 + 10, y1: h - 115, x2: w/2 + 22, y2: h - 136}
            ];
            phialides.forEach(p => {
                ctx.beginPath();
                ctx.moveTo(p.x1, p.y1);
                ctx.lineTo(p.x2, p.y2);
                ctx.stroke();

                // Chains of conidia (spores) - tiny circles
                ctx.fillStyle = "#e0f2fe"; // bright glowing spores
                let cx = p.x2;
                let cy = p.y2;
                for (let i = 0; i < 6; i++) {
                    ctx.beginPath();
                    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                    // float up in chain
                    cy -= 8;
                    cx += (Math.random() - 0.5) * 2;
                }
            });
        }

        // 3. Draw TLC silica bands on pre-img-tlc-scan canvas
        const canvasC = document.getElementById('pre-img-tlc-scan');
        if (canvasC) {
            const ctx = canvasC.getContext('2d');
            const w = canvasC.width;
            const h = canvasC.height;
            ctx.clearRect(0,0,w,h);

            // UV illumination backdrop
            ctx.fillStyle = "#1e1b4b"; // deep UV violet-purple
            ctx.fillRect(0, 0, w, h);

            // Plate boundary
            ctx.fillStyle = "#e2e8f0";
            ctx.fillRect(w/2 - 30, 20, 60, h - 40);

            // Origin line
            ctx.strokeStyle = "#94a3b8";
            ctx.lineWidth = 1;
            ctx.setLineDash([2, 2]);
            ctx.beginPath();
            ctx.moveTo(w/2 - 30, h - 45);
            ctx.lineTo(w/2 + 30, h - 45);
            ctx.stroke();
            ctx.setLineDash([]); // reset

            // Solvent front line
            ctx.strokeStyle = "#38bdf8";
            ctx.beginPath();
            ctx.moveTo(w/2 - 30, 40);
            ctx.lineTo(w/2 + 30, 40);
            ctx.stroke();

            // Glowing bands (separated chromatogram under UV excitation)
            // Red band (lower Rf)
            const redGrad = ctx.createRadialGradient(w/2, h - 75, 2, w/2, h - 75, 12);
            redGrad.addColorStop(0, "rgba(239, 68, 68, 1.0)");
            redGrad.addColorStop(1, "rgba(239, 68, 68, 0.0)");
            ctx.fillStyle = redGrad;
            ctx.beginPath();
            ctx.arc(w/2, h - 75, 12, 0, Math.PI * 2);
            ctx.fill();

            // Orange band (mid Rf)
            const orangeGrad = ctx.createRadialGradient(w/2, h - 110, 2, w/2, h - 110, 10);
            orangeGrad.addColorStop(0, "rgba(249, 115, 22, 1.0)");
            orangeGrad.addColorStop(1, "rgba(249, 115, 22, 0.0)");
            ctx.fillStyle = orangeGrad;
            ctx.beginPath();
            ctx.arc(w/2, h - 110, 10, 0, Math.PI * 2);
            ctx.fill();

            // Yellow band (higher Rf)
            const yellowGrad = ctx.createRadialGradient(w/2, h - 145, 2, w/2, h - 145, 11);
            yellowGrad.addColorStop(0, "rgba(234, 179, 8, 1.0)");
            yellowGrad.addColorStop(1, "rgba(234, 179, 8, 0.0)");
            ctx.fillStyle = yellowGrad;
            ctx.beginPath();
            ctx.arc(w/2, h - 145, 11, 0, Math.PI * 2);
            ctx.fill();
        }
    };

    // ----------------------------------------------------
    // 11. USER IMAGE FILE UPLOAD LOGIC
    // ----------------------------------------------------
    // Trigger file selection on click
    uploadZone.addEventListener('click', () => {
        imageUploadInput.click();
    });

    // Handle Drag & Drop
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = "#fbbf24";
        uploadZone.style.background = "rgba(251, 191, 36, 0.08)";
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = "rgba(251, 191, 36, 0.25)";
        uploadZone.style.background = "rgba(251, 191, 36, 0.02)";
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = "rgba(251, 191, 36, 0.25)";
        uploadZone.style.background = "rgba(251, 191, 36, 0.02)";

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleUploadedFile(files[0]);
        }
    });

    imageUploadInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleUploadedFile(e.target.files[0]);
        }
    });

    const handleUploadedFile = (file) => {
        // Verify size
        if (file.size > 3 * 1024 * 1024) {
            alert("❌ El archivo supera el límite de 3MB. Por favor, selecciona una foto más ligera.");
            return;
        }

        // Verify type
        if (!file.type.startsWith('image/')) {
            alert("❌ Tipo de archivo no admitido. Por favor, sube solo imágenes (PNG, JPG, GIF).");
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const base64Data = event.target.result;
            
            // Add to visual UI polaroid gallery
            addPolaroidToGallery(base64Data, file.name, "Observación del ensayo físico en el laboratorio.");
            
            // Save in localStorage array
            saveUploadedImageToLocalStorage(base64Data, file.name);
        };
        reader.readAsDataURL(file);
    };

    const addPolaroidToGallery = (imgSrc, title, desc, isPreLoaded = false, id = null) => {
        const polaroid = document.createElement('div');
        polaroid.className = "polaroid-card animate-slide-in";
        if (id) polaroid.setAttribute('data-id', id);

        polaroid.innerHTML = `
            <div class="polaroid-img-wrapper">
                <img src="${imgSrc}" alt="${title}">
                <span class="img-badge img-badge-user font-mono">${isPreLoaded ? 'CARGADO' : 'SUBIDO POR TI'}</span>
            </div>
            <div class="polaroid-caption">
                <h4 class="editable-title" contenteditable="true" title="Haz clic para renombrar">${title}</h4>
                <p class="editable-desc" contenteditable="true" title="Haz clic para editar notas">${desc}</p>
                <span class="polaroid-date font-mono">
                    Muestra de Ensayo 
                    <button class="btn-delete-polaroid" style="background:none; border:none; color:#ef4444; float:right; cursor:pointer;" title="Eliminar Foto">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </span>
            </div>
        `;
        
        // Prepend to grid (displays immediately first)
        galleryGrid.insertBefore(polaroid, galleryGrid.firstChild);

        // Bind delete action
        const deleteBtn = polaroid.querySelector('.btn-delete-polaroid');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm("🗑️ ¿Deseas eliminar esta foto de tu galería de evidencias?")) {
                    polaroid.remove();
                    if (id) {
                        deleteImageFromLocalStorage(id);
                    }
                }
            });
        }

        // Bind change edits in local storage on blur
        if (id) {
            const titleEl = polaroid.querySelector('.editable-title');
            const descEl = polaroid.querySelector('.editable-desc');
            
            const updateTexts = () => {
                updateImageTextsInLocalStorage(id, titleEl.innerText, descEl.innerText);
            };

            titleEl.addEventListener('blur', updateTexts);
            descEl.addEventListener('blur', updateTexts);
        }
    };

    const saveUploadedImageToLocalStorage = (base64, filename) => {
        const localImages = JSON.parse(localStorage.getItem('penicillium_gallery_pics') || '[]');
        const id = 'img_' + Date.now();
        const timestamp = new Date().toLocaleDateString('es-ES');
        
        localImages.push({
            id,
            base64,
            filename,
            captionTitle: filename.split('.')[0],
            captionDesc: "Fotografía de evidencia biológica agregada en bitácora.",
            date: timestamp
        });

        localStorage.setItem('penicillium_gallery_pics', JSON.stringify(localImages));
    };

    const loadSavedImagesFromLocalStorage = () => {
        const localImages = JSON.parse(localStorage.getItem('penicillium_gallery_pics') || '[]');
        localImages.forEach(img => {
            addPolaroidToGallery(img.base64, img.captionTitle, img.captionDesc, true, img.id);
        });
    };

    const deleteImageFromLocalStorage = (id) => {
        let localImages = JSON.parse(localStorage.getItem('penicillium_gallery_pics') || '[]');
        localImages = localImages.filter(img => img.id !== id);
        localStorage.setItem('penicillium_gallery_pics', JSON.stringify(localImages));
    };

    const updateImageTextsInLocalStorage = (id, newTitle, newDesc) => {
        const localImages = JSON.parse(localStorage.getItem('penicillium_gallery_pics') || '[]');
        const img = localImages.find(i => i.id === id);
        if (img) {
            img.captionTitle = newTitle;
            img.captionDesc = newDesc;
            localStorage.setItem('penicillium_gallery_pics', JSON.stringify(localImages));
        }
    };

    // ----------------------------------------------------
    // 12. INITIALIZATION ROUTINES
    // ----------------------------------------------------
    const initApp = () => {
        loadLogsFromLocalStorage();
        renderLogTable();
        loadSavedImagesFromLocalStorage();
        initGalleryCanvases();
        
        // Draw an empty spectrum chart in Step 4 initially
        drawSpectroscopyChart();
    };

    initApp();
});
