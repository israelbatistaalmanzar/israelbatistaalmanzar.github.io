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
      email: ['batistaquo', 'gmail.com'].join('@'),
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

    /* Verified OPSEC-sanitized Security & Risk Reduction KPIs (2024–2026) */
    kpis: [
      {
        value: '110',
        suffix: '+',
        tone: 'amber',
        en: {
          label: 'Legacy Vulns Remediated',
          detail: 'Focused IT/OT backlog burn-down with zero downtime'
        },
        es: {
          label: 'Vulnerabilidades Legacy Remediadas',
          detail: 'Reducción de backlog IT/OT sin caídas en producción'
        }
      },
      {
        value: '200',
        suffix: '+',
        tone: 'cyan',
        en: {
          label: 'Endpoints Hardened & Compliant',
          detail: 'Sustained >60% baseline & Windows patch compliance across multi-site ops'
        },
        es: {
          label: 'Endpoints Endurecidos en Compliance',
          detail: 'Más del 60% en cumplimiento de parches y software en operación multi-sitio'
        }
      },
      {
        value: '98.5',
        suffix: '%',
        tone: 'cyan',
        en: {
          label: 'High-Priority SLA Compliance',
          detail: 'Disciplined ServiceNow triage, containment & ITIL 4 governance'
        },
        es: {
          label: 'Cumplimiento SLA de Alta Prioridad',
          detail: 'Triaje en ServiceNow, contención y gobierno ITIL 4'
        }
      },
      {
        value: '12',
        suffix: '',
        tone: 'amber',
        en: {
          label: 'Security & Lean Automations',
          detail: 'PowerShell remediation & workflow hardening · Lean Six Sigma Bronze'
        },
        es: {
          label: 'Automatizaciones de Seguridad y Lean',
          detail: 'Remediación con PowerShell y endurecimiento · Lean Six Sigma Bronze'
        }
      }
    ],

    /* Interactive Unified 2D Map Locations (US + DR) */
    locations: {
      sdo: {
        id: 'sdo',
        coords: '18.49° N · 69.93° W',
        metaRight: 'UTC-4 · Multi-Role Hub',
        en: {
          status: 'Worked · Active Base',
          title: 'Santo Domingo / Distrito Nacional, DR',
          entries: [
            {
              org: 'Jabil',
              role: 'Support Technician II — Endpoint Security & IT/OT Infrastructure',
              period: 'Aug 2025 – Present · Current',
              desc: 'ServiceNow Vulnerability Management, Microsoft Defender EDR, Palo Alto Firewalls, Cisco Switches, Okta/AD, >60% compliance across 200+ site devices, and PowerShell automation.',
              skills: 'ServiceNow VM · Microsoft Defender EDR · Palo Alto · Cisco · Okta/AD · PowerShell'
            },
            {
              org: 'Contraloría General de la República',
              role: 'Network Support Specialist',
              period: 'Feb 2024 – Mar 2024',
              desc: 'Government LAN hardening, Fortinet switch administration, and Active Directory administration.',
              skills: 'Fortinet Switches · LAN Hardening · Active Directory'
            },
            {
              org: 'Outplex',
              role: 'Technical Support & Account Retention Specialist',
              period: 'Oct 2022 – Feb 2024',
              desc: 'Bilingual English technical troubleshooting via Zendesk under strict SLA governance.',
              skills: 'Bilingual EN Support · Zendesk · SLA Governance'
            }
          ]
        },
        es: {
          status: 'Trabajado · Base Activa',
          title: 'Santo Domingo / Distrito Nacional, RD',
          entries: [
            {
              org: 'Jabil',
              role: 'Support Technician II — Seguridad de Endpoints e Infraestructura IT/OT',
              period: 'Ago 2025 – Presente · Actual',
              desc: 'Gestión de Vulnerabilidades en ServiceNow, Microsoft Defender EDR, Firewalls Palo Alto, Switches Cisco, Okta/AD, >60% compliance en 200+ equipos de planta y automatización PowerShell.',
              skills: 'ServiceNow VM · Microsoft Defender EDR · Palo Alto · Cisco · Okta/AD · PowerShell'
            },
            {
              org: 'Contraloría General de la República',
              role: 'Especialista de Soporte de Redes',
              period: 'Feb 2024 – Mar 2024',
              desc: 'Switches Fortinet, endurecimiento de red LAN gubernamental y administración de Active Directory.',
              skills: 'Switches Fortinet · Endurecimiento LAN · Active Directory'
            },
            {
              org: 'Outplex',
              role: 'Especialista de Soporte Técnico y Retención de Cuentas',
              period: 'Oct 2022 – Feb 2024',
              desc: 'Resolución técnica bilingüe en inglés, Zendesk y estricto gobierno de SLAs.',
              skills: 'Soporte Bilingüe EN · Zendesk · Gobierno de SLAs'
            }
          ]
        }
      },
      scb: {
        id: 'scb',
        coords: '18.42° N · 70.11° W',
        metaRight: 'UTC-4 · Industrial IT/OT',
        en: {
          status: 'Worked · Manufacturing Site',
          title: 'San Cristóbal, Dominican Republic',
          entries: [
            {
              org: 'Jabil',
              role: 'IT Support Technician I',
              period: 'Jul 2024 – Aug 2025',
              desc: 'Multi-site endpoint security, Windows & software patching, Active Directory administration, Cisco switch support, and ServiceNow ticketing/vulnerability workflows.',
              skills: 'Endpoint Security · Windows/Software Patching · Active Directory · Cisco · ServiceNow'
            }
          ]
        },
        es: {
          status: 'Trabajado · Planta Industrial',
          title: 'San Cristóbal, República Dominicana',
          entries: [
            {
              org: 'Jabil',
              role: 'IT Support Technician I',
              period: 'Jul 2024 – Ago 2025',
              desc: 'Seguridad de endpoints multi-sitio, parcheo de Windows y software, administración de Active Directory, soporte de switches Cisco y flujos de tickets/vulnerabilidades en ServiceNow.',
              skills: 'Seguridad de Endpoints · Parcheo Windows/Software · Active Directory · Cisco · ServiceNow'
            }
          ]
        }
      },
      md: {
        id: 'md',
        coords: '38.34° N · 75.08° W',
        metaRight: 'Ocean City, MD · EST',
        en: {
          status: 'Worked · On-Site US Experience',
          title: 'Ocean City, Maryland, US',
          entries: [
            {
              org: 'Summer Work & Travel Program',
              role: 'Ocean City, MD — On-Site US Experience',
              period: 'Summers 2021 & 2022',
              desc: 'Direct on-site US workplace experience, high-volume customer operations, cross-cultural teamwork, and full English operational fluency.',
              skills: 'US On-Site Workplace · High-Volume Operations · Cross-Cultural Teamwork · English Fluency'
            }
          ]
        },
        es: {
          status: 'Trabajado · Experiencia Presencial EE. UU.',
          title: 'Ocean City, Maryland, EE. UU.',
          entries: [
            {
              org: 'Summer Work & Travel Program',
              role: 'Ocean City, MD — Experiencia Presencial EE. UU.',
              period: 'Veranos 2021 y 2022',
              desc: 'Experiencia laboral presencial en EE. UU., operaciones de atención de alto volumen, trabajo en equipo multicultural y fluidez operativa total en inglés.',
              skills: 'Entorno Presencial EE. UU. · Operaciones de Alto Volumen · Trabajo Multicultural · Fluidez en Inglés'
            }
          ]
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

    /* Experience Timeline (Section 03 // About & Experience — All 4 Locations) */
    experienceTimeline: [
      {
        id: 'jabil-secops',
        mapTarget: 'jabil-dr',
        highlight: true,
        skills: 'ServiceNow VM · Microsoft Defender EDR · Tenable / Nessus · Palo Alto · Cisco · Okta / AD · PowerShell',
        en: {
          period: 'Jul 2024 – Present',
          progression: '2024 → 2026 · Promoted I → II · 2,050+ Tasks Resolved',
          role: 'Technical Support II — Endpoint Security & IT/OT Infrastructure',
          org: 'Jabil',
          location: 'Santo Domingo & San Cristóbal, DR',
          desc: 'Promoted to Technical Support II across multi-site Fortune 500 operations with 2,050+ enterprise IT/OT & security tasks resolved. Leading vulnerability lifecycle via ServiceNow, Microsoft Defender EDR, Cisco switches, Palo Alto firewalls, Okta & Active Directory governance, Windows/software compliance across 200+ site devices, and PowerShell automation.'
        },
        es: {
          period: 'Jul 2024 – Presente',
          progression: '2024 → 2026 · Promovido I → II · 2,050+ Tareas Resueltas',
          role: 'Technical Support II — Seguridad de Endpoints e Infraestructura IT/OT',
          org: 'Jabil',
          location: 'Santo Domingo y San Cristóbal, RD',
          desc: 'Promovido a Technical Support II en operación multi-sitio Fortune 500 con 2,050+ tareas empresariales IT/OT y de seguridad resueltas. Liderando ciclo de vida de vulnerabilidades vía ServiceNow, Microsoft Defender EDR, switches Cisco, firewalls Palo Alto, gobierno de Okta y Active Directory, cumplimiento de Windows/software en 200+ equipos de planta y automatización con PowerShell.'
        }
      },
      {
        id: 'contraloria-net',
        mapTarget: 'contraloria-sdo',
        highlight: false,
        skills: 'Fortinet Switches · Government LAN Hardening · Active Directory · Network Segmentation',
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
        mapTarget: 'outplex-sdo',
        highlight: false,
        skills: 'Bilingual US English Ops · Zendesk · Strict SLA Governance · Incident Triage',
        en: {
          period: 'Oct 2022 – Feb 2024',
          role: 'Technical Support & Account Retention Specialist',
          org: 'Outplex',
          location: 'Santo Domingo, DR · US English Ops',
          desc: 'Bilingual (EN) technical troubleshooting via Zendesk under strict SLA governance.'
        },
        es: {
          period: 'Oct 2022 – Feb 2024',
          role: 'Especialista de Soporte Técnico y Retención de Cuentas',
          org: 'Outplex',
          location: 'Santo Domingo, RD · Operaciones US English',
          desc: 'Resolución técnica bilingüe (EN) vía Zendesk bajo estricto cumplimiento y gobierno de SLAs.'
        }
      },
      {
        id: 'md-work-travel',
        mapTarget: 'md-us',
        highlight: false,
        skills: 'US On-Site Workplace · High-Volume Operations · Cross-Cultural Teamwork · English Fluency',
        en: {
          period: 'Summers 2021 & 2022',
          role: 'Summer Work & Travel Program (US On-Site Experience)',
          org: '',
          location: 'Ocean City, Maryland, US',
          desc: 'Direct on-site US workplace experience in Ocean City, Maryland across two consecutive summer seasons—high-volume customer operations, cross-cultural teamwork, and full English operational fluency.',
          skills: 'US On-Site Workplace · High-Volume Operations · Cross-Cultural Teamwork · English Fluency'
        },
        es: {
          period: 'Veranos 2021 y 2022',
          role: 'Summer Work & Travel Program (Experiencia Presencial EE. UU.)',
          org: '',
          location: 'Ocean City, Maryland, EE. UU.',
          desc: 'Experiencia laboral presencial en Ocean City, Maryland durante dos temporadas de verano consecutivas—operaciones de alto volumen, trabajo multicultural y fluidez operativa total en inglés.',
          skills: 'Entorno Presencial EE. UU. · Operaciones de Alto Volumen · Trabajo Multicultural · Fluidez en Inglés'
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
          lead: 'Aggregated operational metrics across multi-year Fortune 500 IT/OT operations (2024–2026). All figures are sanitized and abstracted for strict OPSEC compliance.'
        },
        map: {
          kicker: '03 // GLOBAL FOOTPRINT',
          title: 'Where I Operate — And Where Next',
          lead: 'Worked regions glow in Sapphire Cyan (Santo Domingo, San Cristóbal & Maryland). Click any country, US state, or Dominican province—or select a role on the right to fly there.',
          loading: 'Loading interactive 2D map…',
          pillOverview: 'World / Overview',
          openBadge: 'Open Territory',
          openMsg: "I haven't worked in {name} yet — you can make this my next base of operations.",
          openDefaultName: 'this region',
          openMeta: 'Remote or On-Site · Ready to Deploy',
          ctaNextPin: 'You choose the next pin on this map',
          resetRegion: '← Show all experience (World)',
          resetOpen: '← Back to all experience',
          openCta: 'Put {name} on this map',
          hintSelect: 'Select any highlighted region to inspect site coverage.',
          legendActive: 'Worked Region',
          legendGrey: 'Open Territory',
          legendNext: 'Selected / Hovered'
        },
        projects: {
          kicker: '03 // SCALABLE CASE STUDIES',
          title: 'Engineering & Security Projects',
          lead: 'Structured as Problem → Architecture → Verified Result.',
          subKicker: 'SELECTED PROJECTS // HANDS-ON ENGINEERING',
          subTitle: 'Selected Projects',
          indexIntro: 'Hands-on security engineering & infrastructure execution — select any project to inspect its breakdown.',
          catAuto: '01 · Automation',
          catVm: '02 · Vulnerability Management',
          catInfra: '03 · Infrastructure',
          triadProblem: '01 · PROBLEM',
          triadSolution: '02 · HOW I SOLVED IT',
          triadResult: '03 · RESULT',
          lblSkills: 'Skills & Tools',
          viewRepo: 'View Repository'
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
          expKicker: 'CAREER TRAJECTORY // ALL LOCATIONS',
          expTitle: 'Experience',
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
          topLabel: 'Back to Surface',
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
          lead: 'Métricas operativas agregadas de operaciones IT/OT Fortune 500 (2024–2026). Todas las cifras están sanitizadas y abstraídas bajo estricto cumplimiento OPSEC.'
        },
        map: {
          kicker: '03 // PRESENCIA GLOBAL',
          title: 'Dónde Opero — Y Cuál Es el Próximo',
          lead: 'Las regiones trabajadas brillan en Cian Zafiro (Santo Domingo, San Cristóbal y Maryland). Haz clic en cualquier país, estado de EE. UU. o provincia dominicana, o selecciona un rol a la derecha.',
          loading: 'Cargando mapa interactivo 2D…',
          pillOverview: 'Mundo / Vista General',
          openBadge: 'Territorio Disponible',
          openMsg: 'Aún no he trabajado en {name} — puedes hacer que este sea mi próximo lugar de trabajo.',
          openDefaultName: 'esta región',
          openMeta: 'Remoto o Presencial · Disponible',
          ctaNextPin: 'Tú eliges el próximo destino en este mapa',
          resetRegion: '← Ver toda la trayectoria',
          resetOpen: '← Volver a toda la trayectoria',
          openCta: 'Pon a {name} en este mapa',
          hintSelect: 'Selecciona cualquier región resaltada para ver el detalle.',
          legendActive: 'Región Trabajada',
          legendGrey: 'Territorio Disponible',
          legendNext: 'Seleccionado / Cursor'
        },
        projects: {
          kicker: '03 // CASOS DE ESTUDIO ESCALABLES',
          title: 'Proyectos de Ingeniería y Seguridad',
          lead: 'Estructurados en Problema → Arquitectura → Resultado Verificado.',
          subKicker: 'PROYECTOS DESTACADOS // INGENIERÍA PRÁCTICA',
          subTitle: 'Proyectos Destacados',
          indexIntro: 'Ejecución práctica en ingeniería de seguridad e infraestructura — selecciona cualquier proyecto para ver su desglose.',
          catAuto: '01 · Automatización',
          catVm: '02 · Gestión de Vulnerabilidades',
          catInfra: '03 · Infraestructura',
          triadProblem: '01 · PROBLEMA',
          triadSolution: '02 · CÓMO LO RESOLVÍ',
          triadResult: '03 · RESULTADO',
          lblSkills: 'Habilidades y Herramientas',
          viewRepo: 'Ver Repositorio'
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
          expKicker: 'TRAYECTORIA // TODAS LAS UBICACIONES',
          expTitle: 'Experiencia',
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
          topLabel: 'Volver a la Superficie',
          emailCopied: 'Correo copiado'
        }
      }
    }
  };

  global.PORTFOLIO_DATA = PORTFOLIO_DATA;
})(window);
