/* Generated copy of projects.json (offline fallback). Do not edit by hand. */
window.PF = window.PF || {};
window.PF.SNAPSHOT = {
  "schemaVersion": 1,
  "siteId": "site-sahil-jain-portfolio",
  "revision": 1,
  "updated": "2026-11-28T11:03:19.000Z",
  "profile": {
    "name": "Sahil Jain",
    "role": "4th Year, B.Tech. Mechatronics Student",
    "headline": "Building systems that connect hardware, software and the real world.",
    "positioning": "Embedded Systems | Robotics | Industrial Automation | Hardware Development",
    "intro": "Fourth-year engineering student working across firmware, robotics, industrial automation and digital twins. Hands-on experience with ESP32, Arduino, OpenPLC, LabVIEW, Fusion 360, MATLAB, Android Studio and 3D printing.",
    "philosophy": "A system works when its mechanics, electronics and software are designed together. I prototype early, record what fails, and treat each build as a documented lesson.",
    "email": "sahiljain27643@gmail.com",
    "github": "",
    "linkedin": "",
    "location": "",
    "resume": "resume/Sahil-Jain-Resume.pdf",
    "printing": {
      "summary": "I own and operate a Bambu Lab P1S and use it for engineering prototypes, fixtures and enclosures. I have also earned money through 3D printing services.",
      "facts": [
        {
          "label": "Printer",
          "value": "Bambu Lab P1S"
        },
        {
          "label": "Logged print time",
          "value": "More than 700 hours"
        },
        {
          "label": "Paid work",
          "value": "3D printing services"
        },
        {
          "label": "Engineering use",
          "value": "Prototypes"
        }
      ]
    }
  },
  "projects": [
    {
      "id": "two-axis-servo-gimbal",
      "order": 5,
      "featured": true,
      "title": "Two-axis servo-actuated gimbal",
      "short": "A fully assembled two-axis gimbal, designed in Fusion 360 with 3D printed parts and servo actuation, intended for camera or object stabilisation.",
      "detail": "The gimbal was designed entirely in Fusion 360. The mechanical components were 3D printed and the axes are driven by servo motors. The mechanism is fully assembled. Integration with an Arduino Uno is the control stage for camera or object stabilisation.",
      "category": "Robotics and Mechatronics",
      "status": "Completed",
      "technologies": [
        "Fusion 360",
        "3D printing",
        "Servo motors",
        "Arduino Uno"
      ],
      "contributions": "Designed the complete mechanism in Fusion 360, 3D printed the components and assembled the gimbal.",
      "challenges": "Insufficient clearance for Arduino Uno connectors and limited access for board installation.",
      "solutions": "Learned to account for controller dimensions, connector clearance and cable access during the initial CAD design stage.",
      "startDate": "",
      "endDate": "",
      "cover": "images/gimbal/cover.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/gimbal/simulink_block_diagram.jpg",
          "caption": ""
        },
        {
          "src": "images/gimbal/gimbal_view1.jpg",
          "caption": ""
        },
        {
          "src": "images/gimbal/gimbal_view2.jpg",
          "caption": ""
        }
      ],
      "video": "https://youtu.be/M56EdMGNXFY",
      "resources": [
        {
          "id": "r-mwyxb4zletoz",
          "title": "Read the research paper",
          "description": "",
          "url": "documents/gimbal/CCS Mini Project - H009, H013, H022.docx",
          "type": "Research paper"
        }
      ],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "solder-paste-dispenser",
      "order": 1,
      "featured": true,
      "title": "Solder Paste Dispenser",
      "short": "A solder paste dispenser based on the open-source Lumen PnP project.",
      "detail": "Developed an automated solder paste dispensing machine using an ESP32-controlled Cartesian gantry driven by NEMA 17 stepper motors.\n\nThe machine uses a custom lead-screw-based geared mechanism to actuate a syringe and dispense solder paste onto PCB locations.\n\nThe project includes a custom GUI for coordinate extraction, G-code generation and CNC controls, alongside a digital twin for machine visualisation.\n\nSuccessfully demonstrated the complete workflow, from PCB coordinate extraction and G-code generation to physical solder paste dispensing on a dummy PCB.",
      "category": "Embedded Systems",
      "status": "Completed",
      "technologies": [
        "ESP32",
        "NEMA 17 Stepper Motors",
        "Cartesian Gantry",
        "CNC Motion Control",
        "G-code",
        "3D Printing (FDM)",
        "CAD Design",
        "Mechanical Assembly",
        "GUI Development",
        "Digital Twin",
        "Lumen PnP (Open Source)"
      ],
      "contributions": "Modified, 3D-printed and assembled mechanical components.\nDeveloped a custom lead-screw-based geared syringe dispensing mechanism.\nIntegrated ESP32 control with the Cartesian gantry and stepper motors.\nDeveloped the machine GUI using AI-assisted coding, supporting coordinate extraction, G-code generation, jogging and homing.\nBuilt a modified pen plotter test setup to experiment with and validate the mechanism.",
      "challenges": "Achieving consistent solder paste dispensing was challenging due to paste flow characteristics and the need for precise mechanical actuation. The FDM-printed syringe mechanism also required substantial modification to achieve workable dispensing performance.",
      "solutions": "Experimented with the dispensing mechanism and modified the printed syringe assembly to improve paste flow. Used a modified pen plotter as a test platform and validated the complete coordinate-to-dispensing workflow on a dummy PCB.",
      "startDate": "",
      "endDate": "",
      "cover": "images/dispenser/cover.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/dispenser/gui1.jpg",
          "caption": "Extracting paste coordinates"
        },
        {
          "src": "images/dispenser/schematic-view-2.jpg",
          "caption": "Schematic View"
        },
        {
          "src": "images/dispenser/jog_gui.jpg",
          "caption": "Jogging Panel"
        },
        {
          "src": "images/dispenser/final_result.jpg",
          "caption": "Dispensed Solder paste on Dummy PCB"
        }
      ],
      "video": "https://youtu.be/H_AfAktnT4c",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "AI-assisted",
      "aiTools": "Claude",
      "devNote": "AI-assisted development of the custom GUI for PCB coordinate extraction, G-code generation and CNC machine controls. \nMechanical design, hardware integration and physical machine testing were carried out as engineering work.",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "bread-cutting-packaging-machine",
      "order": 2,
      "featured": true,
      "title": "Bread Cutting and Packaging Machine",
      "short": "An automated bread cutting and packaging machine controlled with OpenPLC, Arduino and LabVIEW.",
      "detail": "Developed a fully functional automated bread cutting and packaging machine. The system feeds bread through a cutting mechanism before transferring the sliced bread into a packaging bag.\n\nOpenPLC manages the machine's control logic and sequencing, while ESP32 handles wireless communication and LabVIEW provides the HMI for monitoring and control.\n\nThe project integrates mechanical assemblies, motors, sensors, embedded controllers and custom software tools.",
      "category": "Industrial Automation",
      "status": "Completed",
      "technologies": [
        "OpenPLC",
        "Arduino",
        "LabVIEW",
        "PLC Programming",
        "Industrial Automation",
        "Embedded Systems",
        "Process Control",
        "Hardware Interfacing",
        "HMI Development"
      ],
      "contributions": "Developed OpenPLC control logic and machine sequencing.\nDeveloped the LabVIEW HMI for monitoring and machine control.\nCreated AI-assisted HTML tools for sequence design and live PLC monitoring.\nContributed to hardware integration and system testing.",
      "challenges": "Integrating mechanical, electrical and control systems within budget constraints. Electrical wiring, component availability and working with aluminium extrusion structures presented practical challenges.",
      "solutions": "Developed custom monitoring and sequence-design tools to simplify debugging and system integration. Gained practical experience in PLC programming, HMI development, electrical wiring and multidisciplinary machine automation.",
      "startDate": "",
      "endDate": "",
      "cover": "images/packaging-machine/cover.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/packaging-machine/view1-2.jpg",
          "caption": ""
        },
        {
          "src": "images/packaging-machine/view2-2.jpg",
          "caption": ""
        }
      ],
      "video": "https://youtube.com/shorts/2poZLHaDNb8",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "AI-assisted",
      "aiTools": "Claude",
      "devNote": "AI-assisted development of custom HTML tools for machine sequence design and live PLC monitoring.",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "ur-arm-digital-twin",
      "order": 3,
      "featured": false,
      "title": "UR Robotic Arm Digital Twin",
      "short": "A MATLAB-based digital twin for simulating and visualising a UR robotic arm.",
      "detail": "Developed a MATLAB-based digital twin of a UR5 robotic arm with a custom graphical interface for robot visualisation and interaction.\nThe application includes dedicated jogging and waypoint panels, allowing users to interact with the simulated robotic arm through a structured interface.\nThe project explores robotic simulation, motion control concepts and the development of interactive digital twin applications.",
      "category": "Digital Twins",
      "status": "Completed",
      "technologies": [
        "MATLAB",
        "MATLAB GUI Development",
        "UR5 Robotic Arm",
        "Robotics Simulation",
        "Digital Twin",
        "Robot Motion Control",
        "Waypoint-Based Control"
      ],
      "contributions": "Developed the MATLAB-based digital twin of the UR5 robotic arm.\nBuilt the graphical interface with dedicated jogging and waypoint panels.\nImplemented the robot visualisation and simulation workflow.\nDeveloped the supporting algorithm and application structure.",
      "challenges": "Developing an interactive robotic simulation while organising the GUI, robot visualisation and motion-control workflow into a functional application.",
      "solutions": "Structured the application into dedicated interface panels for jogging and waypoint operations. Gained practical experience in MATLAB GUI development, robotic simulation and digital twin architecture.",
      "startDate": "",
      "endDate": "",
      "cover": "images/robotics/ur-digital-twin.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/robotics/algorithm-flowchart-ur5-digital-twin.jpg",
          "caption": "Algorithm Flowchart"
        },
        {
          "src": "images/robotics/jogging-panel.jpg",
          "caption": "Jogging Panel"
        },
        {
          "src": "images/robotics/waypoint-panel.jpg",
          "caption": "Waypoint Panel"
        }
      ],
      "video": "https://youtu.be/-3jbm9rq_Uw",
      "resources": [
        {
          "id": "r-mwyxb4zldvwc",
          "title": "Read the research paper",
          "description": "",
          "url": "documents/ur-robotic-arm-digital-twin/hmi-project-research-paper-h013-h022-doc.pdf",
          "type": "Research paper"
        }
      ],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "esp32-android-wireless-app",
      "order": 4,
      "featured": false,
      "title": "ESP32 Wireless Communication Application",
      "short": "An Android app that reads data wirelessly over TCP/IP from an ESP32-based OpenPLC system.",
      "detail": "Developed an Android application in Android Studio to communicate with an ESP32-based OpenPLC system over TCP/IP, enabling wireless access to system data.",
      "category": "Embedded Systems",
      "status": "Completed",
      "technologies": [
        "Android Studio",
        "Kotlin",
        "ESP32",
        "OpenPLC",
        "TCP/IP"
      ],
      "contributions": "Developed the Android application and implemented wireless TCP/IP communication with the ESP32-based OpenPLC system.",
      "challenges": "Establishing reliable wireless communication between the Android application and the ESP32-based control system.",
      "solutions": "Gained practical experience with TCP/IP communication, ESP32 integration and Android application development.",
      "startDate": "",
      "endDate": "",
      "cover": "images/esp32-wireless-communication-application/screenshot-2026-11-27-19-23-29-68-887d6c7e5da06cd38da1f4a6b4b5a3c4.jpg",
      "coverCaption": "App UI",
      "images": [],
      "video": "https://youtube.com/shorts/NhZFsWp-4GI",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "AI-assisted",
      "aiTools": "Claude",
      "devNote": "Used Claude to assist with application development and implementation.",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "3d-printing-prototyping",
      "order": 7,
      "featured": false,
      "title": "3D Printing and Prototyping",
      "short": "More than 700 hours on a Bambu Lab P1S, used for engineering prototypes and paid printing services.",
      "detail": "Hands-on 3D printing experience using a Bambu Lab P1S, with over 700 operating hours. Used for fabricating engineering prototypes, functional components and fulfilling paid printing orders, gaining practical experience in additive manufacturing and rapid prototyping.",
      "category": "Mechanical Design and Prototyping",
      "status": "Completed",
      "technologies": [
        "Bambu Lab P1S",
        "FDM 3D Printing",
        "Rapid Prototyping",
        "Additive Manufacturing"
      ],
      "contributions": "Operate and maintain the printer, prepare and produce parts, troubleshoot print issues and fulfil paid 3D printing orders.",
      "challenges": "Managing print failures, dimensional accuracy, material behaviour and print quality across different parts and applications.",
      "solutions": "Developed practical experience in print optimisation, troubleshooting and selecting suitable printing settings for different functional and prototyping requirements.",
      "startDate": "",
      "endDate": "",
      "cover": "images/3d-printing-and-prototyping/img20261122124240.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/3d-printing-and-prototyping/img-20261123-wa0003.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20261121114048.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20261121-wa0000.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20261019101459.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20261016-wa0003.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20261012092539.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20261004-wa0006.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20260915075242.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20260822-wa0011.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20260820-wa0042.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20260716231000.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img20260615021219.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/screenshot-2026-11-27-202000.jpg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20260408-wa0039.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20260404-wa0044.jpeg",
          "caption": ""
        },
        {
          "src": "images/3d-printing-and-prototyping/img-20260716-wa0034.jpeg",
          "caption": ""
        }
      ],
      "video": "",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "local-3d-print-manager",
      "order": 8,
      "featured": false,
      "title": "Local 3D Printing Management Software",
      "short": "An HTML-based local application for managing 3D printing projects, with data storage and backup.",
      "detail": "Developed a browser-based application to organise and manage 3D printing projects locally. Includes project data management and backup functionality, without requiring a remote backend.",
      "category": "Software and Tools",
      "status": "Completed",
      "technologies": [
        "HTML",
        "CSS",
        "JavaScript"
      ],
      "contributions": "Defined the application requirements, workflow and features, and used AI-assisted development to build and refine the tool.",
      "challenges": "Managing project data reliably in a browser-based application while keeping the application fully local.",
      "solutions": "Gained experience in browser-based application development, client-side data management and backup workflows.",
      "startDate": "",
      "endDate": "",
      "cover": "images/local-3d-printing-management-software/3dprintmanager.jpg",
      "coverCaption": "",
      "images": [],
      "video": "",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "AI-assisted",
      "aiTools": "Claude",
      "devNote": "Used Claude to assist with application development, functionality and implementation.",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "four-dof-acrylic-arm",
      "order": 9,
      "featured": false,
      "title": "Four-DOF Acrylic Robotic Arm",
      "short": "A four degree-of-freedom acrylic robotic arm from first year, controlled by an MIT App Inventor Android app.",
      "detail": "Built during first year. The arm is made of acrylic and has four degrees of freedom. It is controlled from an Android application made with MIT App Inventor.",
      "category": "Robotics and Mechatronics",
      "status": "Completed",
      "technologies": [
        "Robotic Mechanisms",
        "MIT App Inventor",
        "Android"
      ],
      "contributions": "Built the acrylic robotic arm and developed the Android application for controlling its movements.",
      "challenges": "Integrating the mechanical structure with the control system to achieve coordinated movement across four degrees of freedom.",
      "solutions": "Gained foundational experience in robotic mechanisms, mechanical assembly and mobile application-based robot control.",
      "startDate": "",
      "endDate": "",
      "cover": "images/robotics/acrylic-roboarm-cover.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/robotics/img-20261127-203917.jpg",
          "caption": "App Developed using MIT App Inventor"
        }
      ],
      "video": "https://youtube.com/shorts/ABOZ-aSmC28",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "rl-grid-navigation",
      "order": 6,
      "featured": false,
      "title": "Reinforcement Learning Grid Navigation",
      "short": "A reinforcement learning agent trained to navigate a 2D grid environment containing obstacles.",
      "detail": "Developed a grid-based navigation environment for an AI/ML project, training a reinforcement learning agent to navigate around obstacles and reach its destination. Compared different trained models to evaluate their navigation behaviour.",
      "category": "AI and Reinforcement Learning",
      "status": "Completed",
      "technologies": [
        "Reinforcement Learning",
        "Python",
        "Grid-based Simulation"
      ],
      "contributions": "Developed the grid environment, implemented the reinforcement learning workflow and trained and compared different agent models.",
      "challenges": "Different training runs produced varying navigation behaviours. Some models found efficient, straight paths, while others followed longer or zigzag routes.",
      "solutions": "Compared multiple trained models to evaluate path efficiency and navigation behaviour, highlighting the impact of training on the agent's performance.",
      "startDate": "",
      "endDate": "",
      "cover": "images/reinforcement-learning-grid-navigation/cover-rl-grid-nav.jpg",
      "coverCaption": "",
      "images": [
        {
          "src": "images/reinforcement-learning-grid-navigation/comparison-map-10.png",
          "caption": "Comparison between differnt trained models - 1"
        },
        {
          "src": "images/reinforcement-learning-grid-navigation/comparison-map-7.png",
          "caption": "Comparison between differnt trained models - 2"
        },
        {
          "src": "images/reinforcement-learning-grid-navigation/comparison-map-9.png",
          "caption": "Comparison between differnt trained models - 3"
        }
      ],
      "video": "",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    },
    {
      "id": "elsi-robotics-sprint-iit-bombay",
      "order": 10,
      "featured": false,
      "title": "ELSI Robotics Sprint — IIT Bombay",
      "short": "Took part in a robotics sprint at IIT Bombay working on line-following robots with Q-learning and PID control. Won a prize.",
      "detail": "Participated in the ELSI Robotics Sprint at IIT Bombay, working on line-following robots using Q-learning and PID-based control. The event involved applying reinforcement learning and classical control techniques to practical robotics challenges. The team secured a prize.",
      "category": "Robotics and Mechatronics",
      "status": "Completed",
      "technologies": [
        "Line-following robots",
        "Q-learning",
        "PID control"
      ],
      "contributions": "Contributed to developing and testing line-following robot behaviour using Q-learning and PID-based control.",
      "challenges": "Balancing navigation accuracy and responsiveness while applying learning-based and PID control approaches to line-following robots.",
      "solutions": "Gained practical experience applying reinforcement learning and classical control techniques to real-world robotic systems under competition constraints.",
      "startDate": "",
      "endDate": "",
      "cover": "images/elsi-robotics-sprint-iit-bombay/elsisprint-cover.jpg",
      "coverCaption": "",
      "images": [],
      "video": "https://youtu.be/i6gLoLAvyig",
      "resources": [],
      "links": [],
      "github": "",
      "maturity": "",
      "devApproach": "",
      "aiTools": "",
      "devNote": "",
      "added": "2026-11-26T00:00:00.000Z"
    }
  ],
  "skills": [
    {
      "id": "s1",
      "name": "ESP32",
      "category": "Embedded Systems"
    },
    {
      "id": "s2",
      "name": "Arduino",
      "category": "Embedded Systems"
    },
    {
      "id": "s3",
      "name": "TCP/IP communication",
      "category": "Embedded Systems"
    },
    {
      "id": "s4",
      "name": "MATLAB",
      "category": "Programming"
    },
    {
      "id": "s6",
      "name": "PID control",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s8",
      "name": "OpenPLC",
      "category": "Industrial Automation"
    },
    {
      "id": "s9",
      "name": "LabVIEW",
      "category": "Industrial Automation"
    },
    {
      "id": "s10",
      "name": "Fusion 360",
      "category": "Mechanical Design"
    },
    {
      "id": "s11",
      "name": "Node-RED",
      "category": "Software and Interfaces"
    },
    {
      "id": "s12",
      "name": "MIT App Inventor",
      "category": "Software and Interfaces"
    },
    {
      "id": "s13",
      "name": "Digital twins",
      "category": "Software and Interfaces"
    },
    {
      "id": "s14",
      "name": "Reinforcement learning",
      "category": "AI/ML"
    },
    {
      "id": "s15",
      "name": "Q-learning",
      "category": "AI/ML"
    },
    {
      "id": "s16",
      "name": "3D printing (Bambu Lab P1S)",
      "category": "Manufacturing and Prototyping"
    },
    {
      "id": "s17",
      "name": "Rapid prototyping",
      "category": "Manufacturing and Prototyping"
    },
    {
      "id": "s-mwyqgm3wb3t0",
      "name": "Python",
      "category": "Programming"
    },
    {
      "id": "s-mwyqgymuv5ce",
      "name": "C++",
      "category": "Programming"
    },
    {
      "id": "s-mwyqhyoe14qe",
      "name": "Nextion Editor",
      "category": "Industrial Automation"
    },
    {
      "id": "s-mwyrngrclwh5",
      "name": "MQTT",
      "category": "Embedded Systems"
    },
    {
      "id": "s-mwyrohp2rtzi",
      "name": "Q-learning",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s-mwyroo8forhl",
      "name": "SLAM",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s-mwyrovaztz5a",
      "name": "Nav2",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s-mwyrp9l76jb4",
      "name": "Reinforcement Learning",
      "category": "Robotics and Control Systems"
    },
    {
      "id": "s-mwyrpok1q7pf",
      "name": "3D Printing",
      "category": "Mechanical Design"
    },
    {
      "id": "s-mwyrq57hk1np",
      "name": "Machine Learning",
      "category": "AI/ML"
    },
    {
      "id": "s-mwzyvhx22re0",
      "name": "IndraWorks",
      "category": "Industrial Automation"
    }
  ],
  "experience": [
    {
      "id": "e1",
      "type": "Competitions",
      "title": "ELSI Robotics Sprint",
      "org": "IIT Bombay",
      "period": "2026",
      "description": "Line-following robots using Q-learning and PID-based control. Won a prize.",
      "link": "https://script.google.com/macros/s/AKfycbwMSjM4xDQq_mqRdXBmR_fvPXjtmqdtZPD8hdIQxEEPuTgAtIa6dw33TpdcsdE2R4ZH/exec",
      "linkLabel": "Leaderboard",
      "competitionId": ""
    },
    {
      "id": "e2",
      "type": "Freelance work",
      "title": "3D printing services",
      "org": "Independent",
      "period": "",
      "description": "Paid 3D printing work for clients.",
      "link": "",
      "linkLabel": "",
      "competitionId": ""
    },
    {
      "id": "e3",
      "type": "Manufacturing experience",
      "title": "Bambu Lab P1S operation",
      "org": "Personal workshop",
      "period": "",
      "description": "More than 700 printing hours, including parts for engineering prototypes.",
      "link": "",
      "linkLabel": "",
      "competitionId": ""
    },
    {
      "id": "e4",
      "type": "Education",
      "title": "Engineering undergraduate, fourth year",
      "org": "",
      "period": "",
      "description": "",
      "link": "",
      "linkLabel": "",
      "competitionId": ""
    },
    {
      "id": "e-mwyqoaragwva",
      "type": "Awards",
      "title": "ELSI Robotics Sprint",
      "org": "IIT Bombay",
      "period": "2026",
      "description": "PID and Reinforcement Learning Based Line Following Robot - Secured 9th Rank",
      "link": "https://certificate.e-yantra.org/validate/9d30a4b219e5e4e06fa9cdd409a4acefadf40839400c5bbe2291829a5bd4e8cb",
      "linkLabel": "Certificate",
      "competitionId": "e1"
    },
    {
      "id": "e-mwyr6wvrfiwf",
      "type": "Competitions",
      "title": "Motion Matrix",
      "org": "NMIMS, MPSTME - Mechatronics Department",
      "period": "2026",
      "description": "Robotics Math Modeling Competition",
      "link": "",
      "linkLabel": "",
      "competitionId": ""
    },
    {
      "id": "e-mwyraideoma6",
      "type": "Awards",
      "title": "Motion Matrix",
      "org": "NMIMS, MPSTME - Mechatronics Department",
      "period": "2026",
      "description": "Won Competition - Secured First Rank",
      "link": "https://drive.google.com/file/d/1lIoIOJ-sz8VXuHCloQBPyxuMj5LXY9xe/view?usp=sharing",
      "linkLabel": "Certificate",
      "competitionId": "e-mwyr6wvrfiwf"
    },
    {
      "id": "e-mwyrfg3kty4r",
      "type": "Competitions",
      "title": "EYRC - E-yantra Robotics Competition",
      "org": "IIT Bombay",
      "period": "2024",
      "description": "Developed Algorithms to move Robotic Arms.\nCreated maps using SLAM, and navigation alogirthms for Rover using NAV2.",
      "link": "https://youtu.be/Yii8BsSAbvQ",
      "linkLabel": "",
      "competitionId": ""
    },
    {
      "id": "e-mwyrgzd02v8s",
      "type": "Independent projects",
      "title": "Bead Couting Machine",
      "org": "",
      "period": "2026",
      "description": "Bead counting machine - In Development",
      "link": "",
      "linkLabel": "",
      "competitionId": ""
    }
  ]
};
