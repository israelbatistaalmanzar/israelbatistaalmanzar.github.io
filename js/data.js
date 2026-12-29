/**
 * Israel Batista — Scalable Portfolio Data & Bilingual i18n Registry
 * Classic script (IIFE) for 100% file:// and GitHub Pages compatibility.
 *
 * OPSEC NOTICE:
 * All metrics below are aggregated from personal performance summaries.
 * Zero internal ticket IDs, hostnames, employee IDs, or confidential records.
 */
(function (global) {
  'use strict';

  const PORTFOLIO_DATA = {
    contact: {
      name: 'Israel Batista',
      email: 'batistaquo@gmail.com',
      linkedin: 'https://www.linkedin.com/in/israelbatistaalmanzar/',
      github: 'https://github.com/israelbatistaalmanzar',
      timezone: 'UTC-4 (US Eastern)',
      cv: {
        en: {
          href: './assets/Israel_Batista_CV.pdf',
          download: 'Israel_Batista_CV_EN.pdf',
          label: 'Download CV (EN · PDF)',
          shortLabel: 'CV (EN)',
          sub: 'Cybersecurity & Infrastructure · ATS Ready'
        },
        es: {
          href: './assets/Israel_Batista_CV_ES.pdf',
          download: 'Israel_Batista_CV_ES.pdf',
          label: 'Descargar CV (ES · PDF)',
          shortLabel: 'CV (ES)',
          sub: 'Ciberseguridad e Infraestructura · Listo para ATS'
        }
      }
    },

    /* Verified OPSEC-sanitized KPIs (2024–2026) */
    kpis: [
      {
        value: '2,050',
        suffix: '+',
        tone: 'cyan',
        en: { label: 'Enterprise Tasks Resolved', detail: 'Sustained multi-site IT/OT & security execution' },
        es: { label: 'Tareas Empresariales Resueltas', detail: 'Ejecución sostenida IT/OT y seguridad multi-sitio' }
      },
      {
        value: '98.5',
        suffix: '%',
        tone: 'cyan',
        en: { label: 'Incident SLA Compliance', detail: 'High-priority response & resolution within target' },
        es: { label: 'Cumplimiento SLA Incidentes', detail: 'Respuesta y resolución prioritaria en objetivo' }
      },
      {
        value: '110',
        suffix: '+',
        tone: 'amber',
        en: { label: 'Legacy Vulns Remediated', detail: 'Focused backlog burn-down with zero downtime' },
        es: { label: 'Vulns Heredadas Remediadas', detail: 'Liquidación de backlog sin interrupción operativa' }
      },
      {
        value: '12',
        suffix: '',
        tone: 'amber',
        en: { label: 'Process & Security Improvements', detail: 'Lean automation & workflow optimization initiatives' },
        es: { label: 'Mejoras de Procesos y Seguridad', detail: 'Iniciativas de automatización Lean y optimización' }
      }
    ],

    /* Exact 24-month ServiceNow SLA throughput (2025-01 through 2026-12) */
    monthlyThroughput: {
      labels: [
        'Jan 25', 'Feb 25', 'Mar 25', 'Apr 25', 'May 25', 'Jun 25',
        'Jul 25', 'Aug 25', 'Sep 25', 'Oct 25', 'Nov 25', 'Dec 25',
        'Jan 26', 'Feb 26', 'Mar 26', 'Apr 26', 'May 26', 'Jun 26',
        'Jul 26', 'Aug 26', 'Sep 26', 'Oct 26', 'Nov 26', 'Dec 26'
      ],
      met: [
        39, 111, 56, 99, 72, 74,
        71, 68, 106, 88, 77, 48,
        41, 84, 60, 52, 52, 24,
        58, 54, 80, 48, 80, 68
      ],
      /* Closures of inherited / overdue SLA tasks (Oct 2026 = 110 legacy VUL burn-down sprint) */
      backlog: [
        0, 2, 0, 0, 2, 1,
        2, 0, 0, 1, 0, 2,
        0, 4, 3, 11, 1, 0,
        6, 3, 11, 108, 0, 2
      ],
      sprintIndex: 21 // Oct 2026
    },

    /* Category-level SLA performance (OPSEC-sanitized percentages) */
    categorySla: [
      {
        code: 'INC',
        pct: 98.5,
        ratio: '',
        tone: 'cyan',
        en: { name: 'Incident Response & Resolution', note: 'High-priority response consistently within target SLA' },
        es: { name: 'Respuesta y Resolución de Incidentes', note: 'Respuesta prioritaria consistentemente dentro del SLA' }
      },
      {
        code: 'VUL',
        pct: 98.1,
        ratio: '',
        tone: 'amber',
        en: { name: 'Vulnerability Backlog Remediation', note: 'Focused sprint burn-down with zero production downtime' },
        es: { name: 'Remediación de Backlog de Vulnerabilidades', note: 'Sprints enfocados sin afectar continuidad operativa' }
      },
      {
        code: 'TASK',
        pct: 97.7,
        ratio: '',
        tone: 'cyan',
        en: { name: 'Infrastructure & Security Tasks', note: 'Sustained multi-site IT/OT operational fulfillment' },
        es: { name: 'Tareas de Infraestructura y Seguridad', note: 'Ejecución operativa IT/OT multi-sitio sostenida' }
      },
      {
        code: 'REQ',
        pct: 96.8,
        ratio: '',
        tone: 'cyan',
        en: { name: 'Enterprise Service Requests', note: 'Reliable governance aligned to ITIL 4 workflows' },
        es: { name: 'Solicitudes Empresariales', note: 'Gobierno confiable alineado a flujos ITIL 4' }
      }
    ],

    /* Verified 2024 -> 2026 progression metrics (OPSEC-sanitized) */
    growth: [
      {
        unit: '/ 5.0',
        max: 5,
        tone: 'cyan',
        points: [
          { label: '2024', value: 3.17 },
          { label: '2026', value: 3.70 }
        ],
        delta: '+16.7%',
        en: { name: 'Performance Evaluation Growth', note: 'Meets Standards → High Standards' },
        es: { name: 'Evolución de Evaluación', note: 'Meets Standards → High Standards' }
      },
      {
        unit: '/ 5.0',
        max: 5,
        tone: 'cyan',
        points: [
          { label: '2024', value: 3.20 },
          { label: '2026', value: 3.80 }
        ],
        delta: '+18.8%',
        en: { name: 'Leadership Competencies', note: 'Exceeds Expectations across resilience & agility' },
        es: { name: 'Competencias de Liderazgo', note: 'Exceeds Expectations en resiliencia y agilidad' }
      },
      {
        unit: '%',
        max: 100,
        tone: 'amber',
        points: [
          { label: 'Target', value: 50 },
          { label: '2025', value: 64 },
          { label: '2026+', value: 70 }
        ],
        delta: '+14 pts vs goal',
        en: { name: 'SAM Compliance (Multi-Site)', note: 'Exceeded 50% baseline; scaling toward 70%' },
        es: { name: 'Cumplimiento SAM (Multi-Sitio)', note: 'Superó meta base de 50%; escalando a 70%' }
      },
      {
        unit: '%',
        max: 100,
        tone: 'cyan',
        points: [
          { label: '2024', value: 95 },
          { label: '2026+', value: 98 }
        ],
        delta: 'Critical & High',
        en: { name: 'Patch & VM Remediation Target', note: 'Monthly SLA raised from 95% to 98% across 2 sites' },
        es: { name: 'Meta Remediación Parches / VM', note: 'Objetivo mensual subió de 95% a 98% en 2 sitios' }
      }
    ],

    /* Interactive Footprint Map Locations */
    locations: {
      sdo: {
        id: 'sdo',
        flag: 'do',
        coords: '18.49° N · 69.93° W',
        volume: '1,034+ SLAs',
        en: {
          title: 'Santo Domingo, Dominican Republic',
          role: 'Primary Enterprise Base · UTC-4',
          status: 'Active Operations',
          desc: 'Leading multi-site Vulnerability Management, Endpoint Security (EDR), incident SLA governance, SAM compliance (64%), and network modernization.'
        },
        es: {
          title: 'Santo Domingo, República Dominicana',
          role: 'Base Empresarial Principal · UTC-4',
          status: 'Operación Activa',
          desc: 'Gestión multi-sitio de vulnerabilidades, seguridad de endpoints (EDR), gobierno SLA, cumplimiento SAM (64%) y modernización de red.'
        }
      },
      scb: {
        id: 'scb',
        flag: 'do',
        coords: '18.42° N · 70.11° W',
        volume: '696+ SLAs',
        en: {
          title: 'San Cristóbal, Dominican Republic',
          role: 'Industrial IT/OT Manufacturing Site · UTC-4',
          status: 'Active Coverage',
          desc: 'Origin site (Support Technician I → II) protecting industrial manufacturing IT/OT endpoints, core network uptime (99.85%+), and rapid vulnerability remediation.'
        },
        es: {
          title: 'San Cristóbal, República Dominicana',
          role: 'Sitio Industrial IT/OT de Manufactura · UTC-4',
          status: 'Cobertura Activa',
          desc: 'Sitio base (Support Technician I → II) protegiendo endpoints IT/OT de manufactura, uptime de red core (99.85%+) y remediación de vulnerabilidades.'
        }
      },
      usa: {
        id: 'usa',
        flag: 'us',
        coords: 'Eastern Time · UTC-4',
        volume: 'Global Fortune 500',
        en: {
          title: 'United States — Remote Alignment',
          role: 'Fortune 500 Operations & Timezone Match',
          status: 'Collaboration & Open to Remote',
          desc: 'Full working-hour overlap with US Eastern Time (UTC-4), bilingual EN/ES communication, and proven coordination with US & global IT/SecOps teams.'
        },
        es: {
          title: 'Estados Unidos — Alineación Remota',
          role: 'Operaciones Fortune 500 y Zona Horaria',
          status: 'Colaboración y Disponible Remoto',
          desc: 'Solapamiento total con horario US Eastern (UTC-4), comunicación bilingüe EN/ES y coordinación comprobada con equipos globales IT/SecOps.'
        }
      },
      next: {
        id: 'next',
        flag: 'pin',
        coords: 'Your HQ · Remote',
        volume: 'Open Now',
        en: {
          title: 'Your Team — Next Pin on This Map',
          role: 'Remote · US & Multinational',
          status: 'Ready to Deploy',
          desc: 'Looking for a Cybersecurity / Vulnerability Management Analyst, SOC Operations, or SecOps Engineer? Send a quick note and let’s put your city on this map.'
        },
        es: {
          title: 'Tu Equipo — Próximo Pin en Este Mapa',
          role: 'Remoto · EE. UU. y Multinacional',
          status: 'Listo para Iniciar',
          desc: '¿Buscas un Analista de Ciberseguridad / VM, SOC Operations o Ingeniero SecOps? Escríbeme y pongamos tu ciudad en este mapa.'
        }
      }
    },

    /* ======================================================================
       SCALABLE PROJECTS REGISTRY
       To add a new project later, simply append an object to this array:
       {
         id: 'my-new-project',
         category: 'automation' | 'vm' | 'infra',
         featured: false,
         tags: ['Python', 'SIEM'],
         repoUrl: 'https://github.com/israelbatistaalmanzar/your-repo',
         en: { title: '...', badge: '...', problem: '...', architecture: '...', result: '...' },
         es: { title: '...', badge: '...', problem: '...', architecture: '...', result: '...' }
       }
       ====================================================================== */
    projects: [
      {
        id: 'secops-ps-kit',
        category: 'automation',
        featured: true,
        tags: ['PowerShell 5.1 / 7.4+', 'AST Gate', 'Pester v5', 'GitHub Actions', 'MIT'],
        repoUrl: 'https://github.com/israelbatistaalmanzar/secops-powershell-remediation-kit',
        pipeline: [
          { num: '01', code: 'AST Gate', en: 'Blocks secrets, IEX & legacy WMI', es: 'Bloquea secretos, IEX y WMI legado' },
          { num: '02', code: '-WhatIf', en: 'Mandatory dry-run & rollback meta', es: 'Dry-run y rollback obligatorio' },
          { num: '03', code: 'WinRM / CIM', en: 'Remote dual-version patching', es: 'Parcheo remoto PS 5.1 / 7.4+' },
          { num: '04', code: 'JSON Telemetry', en: 'Audit-ready for SIEM & ServiceNow', es: 'JSON auditable para SIEM/ITSM' }
        ],
        en: {
          title: 'SecOps PowerShell Remediation Kit',
          badge: 'Open Source · CI Passing',
          problem: 'Ad-hoc vulnerability scripts risk production outages, lack rollback paths, and fail audit traceability across mixed PowerShell fleets.',
          architecture: 'Four-stage enterprise remediation pipeline enforcing static AST security gates, mandatory -WhatIf dry runs, remote WinRM/CIM execution, and structured per-host JSON telemetry.',
          result: 'Verified via Pester v5 and GitHub Actions; produces audit-ready evidence aligned with NIST CSF 2.0, ISO/IEC 27001, and ITIL 4.'
        },
        es: {
          title: 'SecOps PowerShell Remediation Kit',
          badge: 'Open Source · CI en Verde',
          problem: 'Los scripts improvisados de remediación arriesgan caídas en producción, carecen de rollback y no dejan trazabilidad auditable.',
          architecture: 'Pipeline empresarial de 4 etapas con gate AST de seguridad, -WhatIf obligatorio, ejecución remota WinRM/CIM y telemetría JSON por host.',
          result: 'Verificado con Pester v5 y GitHub Actions; genera evidencia auditable alineada a NIST CSF 2.0, ISO/IEC 27001 e ITIL 4.'
        }
      },
      {
        id: 'vul-backlog-burndown',
        category: 'vm',
        featured: false,
        tags: ['Tenable.io', 'Nessus', 'MDE (EDR)', 'ServiceNow', 'IT/OT'],
        repoUrl: '',
        en: {
          title: 'Multi-Site IT/OT Vulnerability Burn-Down',
          badge: 'Enterprise Impact',
          problem: 'Inherited and late-assigned vulnerability tasks dating back to 2023–2025 accumulated across industrial IT/OT environments (SDO & SCB).',
          architecture: 'Risk-based prioritization combining Tenable.io telemetry, Microsoft Defender for Endpoint visibility, ServiceNow governance, and coordinated maintenance windows.',
          result: 'Closed 153 / 156 vulnerability SLAs (98.1%), burning down 110 legacy items in a single October 2026 sprint while maintaining 95%+ patching and 98.5% Incident SLA compliance.'
        },
        es: {
          title: 'Remediación y Liquidación IT/OT Multi-Sitio',
          badge: 'Impacto Empresarial',
          problem: 'Vulnerabilidades heredadas y asignaciones tardías (con origen desde 2023–2025) acumuladas en entornos industriales IT/OT (SDO y SCB).',
          architecture: 'Priorización basada en riesgo combinando Tenable.io, Microsoft Defender for Endpoint, gobierno ServiceNow y ventanas coordinadas.',
          result: '153 / 156 SLAs de vulnerabilidades cerrados (98.1%), liquidando 110 heredadas en un solo sprint de octubre 2026 con 95%+ en parches y 98.5% en SLA de incidentes.'
        }
      },
      {
        id: 'homelab-docker',
        category: 'infra',
        featured: false,
        tags: ['Linux', 'Docker', 'Hardening', 'Networking', 'Monitoring'],
        repoUrl: '',
        en: {
          title: '24/7 Hardened Linux & Docker Homelab',
          badge: 'Personal Lab',
          problem: 'Security and automation ideas need an isolated, always-on environment to validate hardening baselines before touching corporate infrastructure.',
          architecture: 'Hardened Ubuntu server running containerized Docker stacks with isolated networking, reverse proxy routing, automated backups, and telemetry monitoring.',
          result: 'Continuous sandbox for validating detection workflows, container security posture, and operational automation scripts.'
        },
        es: {
          title: 'Homelab Linux & Docker Endurecido 24/7',
          badge: 'Laboratorio Propio',
          problem: 'Las ideas de seguridad y automatización requieren un entorno aislado y continuo para probar controles antes de producción.',
          architecture: 'Servidor Linux endurecido ejecutando stacks Docker en red segmentada, proxy inverso, respaldos automáticos y monitoreo de telemetría.',
          result: 'Entorno continuo para validar flujos de detección, postura de contenedores y scripts de automatización operativa.'
        }
      },
      {
        id: 'network-cost-kaizen',
        category: 'infra',
        featured: false,
        tags: ['Cisco / Palo Alto', 'eKaizen', 'SAM / ITAM', 'Lean Bronze'],
        repoUrl: '',
        en: {
          title: 'Network Modernization, Cost Optimization & Lean Improvements',
          badge: 'Enterprise Milestone',
          problem: 'Legacy switching hardware, rising bandwidth costs, and software inventory gaps challenged uptime and audit readiness.',
          architecture: 'End-of-life (EOL) switch refresh under strict ITIL change control, service renegotiation, Power BI SAM compliance tracking, and Lean A3/Kaizen execution.',
          result: 'Increased bandwidth speed by 60% while cutting service cost by 50%, maintained 99.85%+ uptime, reached 64% SAM compliance, and delivered 12 improvement initiatives.'
        },
        es: {
          title: 'Modernización de Red, Costos y Mejora Continua',
          badge: 'Hito Empresarial',
          problem: 'Equipos de red EOL, costos crecientes de ancho de banda y brechas de inventario de software impactaban disponibilidad y auditorías.',
          architecture: 'Reemplazo de switch EOL bajo control de cambios ITIL, renegociación de enlace, tracking SAM y metodología Lean A3/Kaizen.',
          result: '+60% velocidad de ancho de banda reduciendo 50% el costo, uptime 99.85%+, cumplimiento SAM 64% y 12 iniciativas de mejora.'
        }
      }
    ],

    /* 3 Minimalist Transparent Ocean Bubbles for Section 01 */
    socPillars: [
      {
        en: {
          title: 'Vulnerability Management',
          stack: 'Tenable · Nessus · ServiceNow · PowerShell'
        },
        es: {
          title: 'Gestión de Vulnerabilidades',
          stack: 'Tenable · Nessus · ServiceNow · PowerShell'
        }
      },
      {
        en: {
          title: 'EDR & SOC Operations',
          stack: 'Defender EDR · NIST CSF 2.0 · ISO 27001 · ITIL 4'
        },
        es: {
          title: 'EDR y Operaciones SOC',
          stack: 'Defender EDR · NIST CSF 2.0 · ISO 27001 · ITIL 4'
        }
      },
      {
        en: {
          title: 'Network, IAM & SecOps',
          stack: 'Cisco · Palo Alto · AD · Okta · Linux · Docker'
        },
        es: {
          title: 'Red, IAM y SecOps',
          stack: 'Cisco · Palo Alto · AD · Okta · Linux · Docker'
        }
      }
    ],

    /* Select Services & Technical Builds (Section 04) */
    services: [
      {
        id: 'vuln-assessment',
        signature: false,
        tags: ['Tenable / Nessus', 'PowerShell', 'NIST CSF', 'Windows & Linux'],
        subject: 'Scope Inquiry — Vulnerability Assessment & Safe Remediation',
        en: {
          title: 'Vulnerability Assessment & Safe Remediation',
          desc: 'Endpoint & server vulnerability auditing, risk-based prioritization, and tested PowerShell/Linux remediation scripts with dry-run & rollback safeguards.'
        },
        es: {
          title: 'Evaluación de Vulnerabilidades y Remediación Segura',
          desc: 'Auditoría de vulnerabilidades en endpoints y servidores, priorización por riesgo y scripts probados de PowerShell/Linux con dry-run y rollback.'
        }
      },
      {
        id: 'linux-docker',
        signature: false,
        tags: ['Ubuntu Server', 'Docker', 'UFW', 'Nginx', 'WireGuard'],
        subject: 'Scope Inquiry — Self-Hosted Linux & Docker Infrastructure',
        en: {
          title: 'Self-Hosted Linux & Docker Infrastructure',
          desc: 'Hardened Ubuntu/Linux servers, containerized Docker Compose stacks, reverse proxy, Zero-Trust SSO, and automated backups without recurring SaaS lock-in.'
        },
        es: {
          title: 'Infraestructura Linux y Docker Autoalojada',
          desc: 'Servidores Ubuntu/Linux endurecidos, stacks Docker Compose, proxy inverso, SSO Zero-Trust y respaldos automatizados sin dependencia SaaS recurrente.'
        }
      },
      {
        id: 'network-firewall',
        signature: false,
        tags: ['Cisco', 'Palo Alto', 'Fortinet', 'VLANs', 'DNS Filtering'],
        subject: 'Scope Inquiry — Network, Firewall & Secure Wi-Fi Architecture',
        en: {
          title: 'Network, Firewall & Secure Wi-Fi Architecture',
          desc: 'LAN/VLAN segmentation, firewall rule hardening, split-horizon DNS filtering, encrypted VPN access, and isolated guest Wi-Fi architectures.'
        },
        es: {
          title: 'Arquitectura de Red, Firewall y Wi-Fi Seguro',
          desc: 'Segmentación LAN/VLAN, endurecimiento de reglas firewall, filtrado DNS split-horizon, acceso VPN cifrado y redes Wi-Fi de invitados aisladas.'
        }
      },
      {
        id: 'custom-web',
        signature: true,
        tags: ['Vanilla HTML/CSS/JS', 'WebGL / Canvas', 'Custom UI/UX', 'GitHub Pages'],
        subject: 'Scope Inquiry — Custom Interactive & High-Performance Web Design',
        en: {
          title: 'Custom Interactive & High-Performance Web Design',
          badge: 'Signature Craft',
          desc: 'Bespoke, art-directed web experiences and personal portfolios engineered with the same cinematic polish and ultra-low RAM/CPU discipline as this site.'
        },
        es: {
          title: 'Diseño Web Interactivo y de Alto Rendimiento',
          badge: 'Diseño de Autor',
          desc: 'Experiencias web y portafolios a medida con dirección de arte cinematográfica y la misma disciplina ultra-ligera de RAM y CPU de este sitio.'
        }
      }
    ],

    /* Experience Timeline (Section 03 // About & Experience) */
    experienceTimeline: [
      {
        id: 'jabil-secops',
        highlight: true,
        en: {
          period: 'Jul 2024 – Present',
          role: 'Technical Support II — Endpoint Security & IT/OT Infrastructure',
          org: 'Jabil',
          location: 'Santo Domingo & San Cristóbal, DR',
          desc: 'Vulnerability lifecycle via ServiceNow, Microsoft Defender EDR, Cisco switches, Palo Alto firewalls, Okta & Active Directory governance, Windows/software compliance across 200+ site devices, and PowerShell automation.'
        },
        es: {
          period: 'Jul 2024 – Presente',
          role: 'Technical Support II — Seguridad de Endpoints e Infraestructura IT/OT',
          org: 'Jabil',
          location: 'Santo Domingo y San Cristóbal, RD',
          desc: 'Ciclo de vida de vulnerabilidades vía ServiceNow, Microsoft Defender EDR, switches Cisco, firewalls Palo Alto, gobierno de Okta y Active Directory, cumplimiento de Windows/software en 200+ equipos de planta y automatización con PowerShell.'
        }
      },
      {
        id: 'contraloria-net',
        highlight: false,
        en: {
          period: 'Feb 2024 – Mar 2024',
          role: 'Network Support Specialist (Technical Internship)',
          org: 'Contraloría General de la República',
          location: 'Santo Domingo, DR',
          desc: 'Government LAN hardening, Fortinet switch administration, and Active Directory support.'
        },
        es: {
          period: 'Feb 2024 – Mar 2024',
          role: 'Especialista de Soporte de Redes (Pasantía Técnica)',
          org: 'Contraloría General de la República',
          location: 'Santo Domingo, RD',
          desc: 'Endurecimiento de red LAN gubernamental, administración de switches Fortinet y soporte de Active Directory.'
        }
      },
      {
        id: 'outplex-sla',
        highlight: false,
        en: {
          period: 'Oct 2022 – Feb 2024',
          role: 'Technical Support & Account Retention Specialist',
          org: 'Outplex',
          location: 'Dominican Republic · US English Ops',
          desc: 'Bilingual (EN) technical troubleshooting via Zendesk under strict SLA governance.'
        },
        es: {
          period: 'Oct 2022 – Feb 2024',
          role: 'Especialista de Soporte Técnico y Retención de Cuentas',
          org: 'Outplex',
          location: 'República Dominicana · Operaciones US English',
          desc: 'Resolución técnica bilingüe (EN) vía Zendesk bajo estricto cumplimiento y gobierno de SLAs.'
        }
      }
    ],

    /* Complete UI i18n strings */
    i18n: {
      en: {
        nav: {
          capabilities: 'Capabilities',
          work: 'Work',
          about: 'About',
          services: 'Services'
        },
        hero: {
          eyebrow: 'SECOPS · VULNERABILITY MANAGEMENT · IT/OT EDR',
          subtitle: 'Cybersecurity & Vulnerability Management Analyst · Securing Fortune 500 Corporate & Industrial (IT/OT) Environments.',
          chip1: 'UTC-4 · US East Overlap',
          chip2: 'Bilingual EN / ES',
          chip3: 'Tenable · Defender EDR · ServiceNow',
          pressStart: 'PRESS START',
          hint: 'ENTER · SPACE · SCROLL TO EXPLORE',
          scrollLabel: 'Dive into portfolio'
        },
        hire: {
          kicker: '01 // CORE CAPABILITIES',
          title: 'Ready to reduce risk from day one.',
          lead: 'Fortune 500 IT/OT Cybersecurity & Vulnerability Management.',
          nextPinBanner: 'Selected on map: ready to connect about adding your team to the footprint.'
        },
        metrics: {
          kicker: '02 // IMPACT & PROJECTS',
          title: 'Impact Measured in Production',
          lead: 'Aggregated operational metrics across multi-year Fortune 500 IT/OT operations (2024–2026). All figures are sanitized and abstracted for strict OPSEC compliance.',
          tabPanelProjects: 'Selected Projects',
          tabPanelTelemetry: 'Operational Telemetry',
          tabPanelFootprint: 'Global Footprint Map',
          tabThroughput: '24-Month Histogram',
          tabCategory: 'SLA by Category',
          tabGrowth: '2024 → 2026 Growth',
          legendMet: 'Resolved Within SLA',
          legendBacklog: 'Remediation Sprint Milestone',
          sprintNote: 'Highlighted milestone (Oct 2026): Focused remediation sprint clearing 110+ legacy vulnerabilities with zero production downtime.',
          tooltipHint: 'Hover or focus any bar to inspect monthly trend.',
          methodNote: 'Methodology: Metrics reflect sanitized, aggregated SLA governance and vulnerability remediation sprints across corporate and industrial (IT/OT) endpoints, prioritizing safe risk reduction without disrupting production uptime.'
        },
        map: {
          kicker: '03 // GLOBAL FOOTPRINT',
          title: 'Where I Operate — And Where Next',
          lead: 'Greyed zones represent regions not yet covered. Active sites and remote alignment are illuminated in Sapphire.',
          insetLabel: 'DOMINICAN REPUBLIC DETAIL',
          ctaNextPin: 'You choose the next pin on this map',
          hintSelect: 'Select any highlighted pin or flag to inspect site coverage.',
          legendActive: 'Active / Worked',
          legendGrey: 'Not Yet Covered',
          legendNext: 'Next Opportunity'
        },
        projects: {
          kicker: '03 // SCALABLE CASE STUDIES',
          title: 'Engineering & Security Projects',
          lead: 'Structured as Problem → Architecture → Verified Result. Built on a modular data registry ready for continuous additions.',
          filterAll: 'All',
          filterAuto: 'Automation',
          filterVm: 'Vulnerability Mgmt',
          filterInfra: 'Infrastructure',
          lblProblem: 'Problem',
          lblArch: 'Architecture',
          lblResult: 'Result',
          viewRepo: 'View Repository',
          futureNote: 'Modular registry: new projects plug directly into js/data.js without modifying HTML or CSS.'
        },
        services: {
          kicker: '04 // SELECT SERVICES & BUILDS',
          title: 'Technical Consulting & Custom Builds',
          lead: 'Open to full-time remote security roles and select technical projects. Clear scope, zero bloat, production-grade execution.',
          cta: 'Request Scope'
        },
        story: {
          kicker: '03 // ABOUT & EXPERIENCE',
          title: 'Career Evolution & Standards',
          lead: 'Systems Engineer focused on protecting corporate and industrial (IT/OT) environments without slowing operations down. I combine risk-based vulnerability remediation, endpoint defense, and rollback-first automation to deliver calm, auditable security at scale.',
          tabTimeline: 'Experience Timeline',
          tabFootprint: 'Global Footprint Map',
          t1Year: '2024 · FOUNDATION',
          t1Title: 'Support Technician I → Promoted to II',
          t1Desc: 'Led 95%+ patching & vulnerability remediation, earned Lean Bronze Certification, and boosted bandwidth by 60% at -50% cost.',
          t2Year: '2025 · IMPACT',
          t2Title: 'Multi-Site IT/OT Ownership (SDO + SCB)',
          t2Desc: 'Consistent High Standards evaluation (+16.7% YoY growth). Delivered 98.5% Incident SLA compliance, 12 process improvements, 64% SAM compliance, and focused vulnerability burn-down sprints.',
          t3Year: '2026 · SCALING',
          t3Title: 'SecOps Automation & 98% VM Target',
          t3Desc: 'Driving 98% monthly remediation for Critical & High vulnerabilities, 70% SAM target, PowerShell/Python remediation automation, and open-source SecOps tooling.',
          credsTitle: 'Education, Certifications & Recognition',
          creds: [
            { title: 'B.S. in Systems Engineering', meta: 'Universidad APEC (UNAPEC)' },
            { title: 'Cybersecurity Auditing & Risk Management', meta: 'ITLA · Tech Institute' },
            { title: 'Cisco CCNA: Networking Basics & Introduction to Networks', meta: 'Cisco Networking Academy' },
            { title: 'Lean Six Sigma Bronze Certification', meta: 'Jabil' },
            { title: 'IT Management Recognition & Corporate Excellence Awards', meta: 'Jabil' }
          ],
          fwTitle: 'Frameworks & Governance',
          fws: [
            { code: 'NIST CSF 2.0', desc: 'Asset visibility, risk-based vulnerability prioritization, and measurable remediation loops.' },
            { code: 'ISO/IEC 27001', desc: 'Repeatable controls, documentation discipline, and traceable endpoint change evidence.' },
            { code: 'ITIL 4', desc: 'Safe change governance, ServiceNow SLA mastery, and rollback-first execution.' }
          ]
        },
        footer: {
          copy: '© 2026 Israel Batista · SecOps & Vulnerability Management · UTC-4',
          top: 'Back to Surface ↑',
          emailCopied: 'Email copied'
        }
      },
      es: {
        nav: {
          capabilities: 'Capacidades',
          work: 'Trabajo',
          about: 'Sobre Mí',
          services: 'Servicios'
        },
        hero: {
          eyebrow: 'SECOPS · GESTIÓN DE VULNERABILIDADES · IT/OT EDR',
          subtitle: 'Analista de Ciberseguridad y Gestión de Vulnerabilidades · Protegiendo Entornos Corporativos e Industriales (IT/OT) Fortune 500.',
          chip1: 'UTC-4 · Horario US East',
          chip2: 'Bilingüe EN / ES',
          chip3: 'Tenable · Defender EDR · ServiceNow',
          pressStart: 'PRESS START',
          hint: 'ENTER · ESPACIO · DESLIZA PARA EXPLORAR',
          scrollLabel: 'Sumergirse en el portafolio'
        },
        hire: {
          kicker: '01 // CAPACIDADES CLAVE',
          title: 'Listo para reducir riesgo desde el día uno.',
          lead: 'Ciberseguridad y Gestión de Vulnerabilidades IT/OT Fortune 500.',
          nextPinBanner: 'Seleccionado en el mapa: listo para conversar y sumar tu equipo al mapa.'
        },
        metrics: {
          kicker: '02 // IMPACTO Y PROYECTOS',
          title: 'Impacto Medido en Producción',
          lead: 'Métricas operativas agregadas de operaciones IT/OT Fortune 500 (2024–2026). Todas las cifras están sanitizadas y abstraídas bajo estricto cumplimiento OPSEC.',
          tabPanelProjects: 'Proyectos Destacados',
          tabPanelTelemetry: 'Telemetría Operativa',
          tabPanelFootprint: 'Mapa de Presencia Global',
          tabThroughput: 'Histograma 24 Meses',
          tabCategory: 'SLA por Categoría',
          tabGrowth: 'Evolución 2024 → 2026',
          legendMet: 'Resueltos en SLA',
          legendBacklog: 'Hito Sprint de Remediación',
          sprintNote: 'Hito destacado (Oct 2026): Sprint enfocado de remediación liquidando 110+ vulnerabilidades heredadas sin afectar producción.',
          tooltipHint: 'Pasa el cursor o enfoca cualquier barra para ver la tendencia mensual.',
          methodNote: 'Metodología: Las métricas reflejan gobierno de SLAs y sprints de remediación de vulnerabilidades sanitizados y agregados en endpoints corporativos e industriales (IT/OT), priorizando la reducción segura de riesgo sin afectar la continuidad operativa.'
        },
        map: {
          kicker: '03 // PRESENCIA GLOBAL',
          title: 'Dónde Opero — Y Cuál Es el Próximo',
          lead: 'Las zonas grises representan áreas donde aún no he trabajado. Mis sitios activos y alcance remoto brillan en zafiro.',
          insetLabel: 'DETALLE REPÚBLICA DOMINICANA',
          ctaNextPin: 'Tú eliges el próximo destino en este mapa',
          hintSelect: 'Selecciona cualquier pin o bandera resaltada para ver el detalle.',
          legendActive: 'Activo / Trabajado',
          legendGrey: 'Aún Sin Cobertura',
          legendNext: 'Próximo Destino'
        },
        projects: {
          kicker: '03 // CASOS DE ESTUDIO ESCALABLES',
          title: 'Proyectos de Ingeniería y Seguridad',
          lead: 'Estructurados en Problema → Arquitectura → Resultado Verificado. Registro modular listo para seguir agregando proyectos.',
          filterAll: 'Todos',
          filterAuto: 'Automatización',
          filterVm: 'Vulnerabilidades',
          filterInfra: 'Infraestructura',
          lblProblem: 'Problema',
          lblArch: 'Arquitectura',
          lblResult: 'Resultado',
          viewRepo: 'Ver Repositorio',
          futureNote: 'Registro modular: los nuevos proyectos se agregan directo en js/data.js sin tocar HTML ni CSS.'
        },
        services: {
          kicker: '04 // SERVICIOS SELECTOS Y SOLUCIONES',
          title: 'Consultoría Técnica y Soluciones a Medida',
          lead: 'Disponible para roles remotos de seguridad a tiempo completo y proyectos técnicos selectos. Alcance claro, cero relleno y ejecución a nivel de producción.',
          cta: 'Solicitar Alcance'
        },
        story: {
          kicker: '03 // SOBRE MÍ Y EXPERIENCIA',
          title: 'Evolución Profesional y Marcos',
          lead: 'Ingeniero en Sistemas enfocado en proteger entornos corporativos e industriales (IT/OT) sin frenar la operación. Combino remediación de vulnerabilidades basada en riesgo, defensa de endpoints y automatización con rollback para entregar seguridad auditable y estable.',
          tabTimeline: 'Trayectoria',
          tabFootprint: 'Mapa de Operación',
          t1Year: '2024 · BASE',
          t1Title: 'Support Technician I → Promovido a II',
          t1Desc: '95%+ en parches y remediación, certificación Lean Bronze y +60% de ancho de banda con -50% de costo.',
          t2Year: '2025 · IMPACTO',
          t2Title: 'Operación Multi-Sitio IT/OT (SDO + SCB)',
          t2Desc: 'Evaluación consistente en High Standards (+16.7% YoY). 98.5% SLA de incidentes, 12 mejoras de procesos, 64% SAM y sprints enfocados de remediación.',
          t3Year: '2026 · ESCALA',
          t3Title: 'Automatización SecOps y Meta 98% VM',
          t3Desc: '98% mensual en vulnerabilidades Críticas y Altas, meta 70% SAM, automatización en PowerShell/Python y herramientas open-source.',
          credsTitle: 'Educación, Certificaciones y Reconocimientos',
          creds: [
            { title: 'Ingeniería en Sistemas de Computación (B.S.)', meta: 'Universidad APEC (UNAPEC)' },
            { title: 'Auditoría de Ciberseguridad y Gestión de Riesgos', meta: 'ITLA · Tech Institute' },
            { title: 'Cisco CCNA: Networking Basics & Introduction to Networks', meta: 'Cisco Networking Academy' },
            { title: 'Certificación Lean Six Sigma Bronze', meta: 'Jabil' },
            { title: 'Reconocimiento de Gerencia de TI y Premios de Excelencia Corporativa', meta: 'Jabil' }
          ],
          fwTitle: 'Marcos y Gobierno',
          fws: [
            { code: 'NIST CSF 2.0', desc: 'Visibilidad de activos, priorización por riesgo y ciclos medibles de remediación.' },
            { code: 'ISO/IEC 27001', desc: 'Controles repetibles, disciplina documental y evidencia auditable en endpoints.' },
            { code: 'ITIL 4', desc: 'Control de cambios seguro, dominio de SLAs en ServiceNow y ejecución con rollback.' }
          ]
        },
        footer: {
          copy: '© 2026 Israel Batista · SecOps & Gestión de Vulnerabilidades · UTC-4',
          top: 'Volver a la Superficie ↑',
          emailCopied: 'Correo copiado'
        }
      }
    }
  };

  global.PORTFOLIO_DATA = PORTFOLIO_DATA;
})(window);
