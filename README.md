# Medicover — Intelligent Multi-Agent Clinical Triage & Consultation Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Architecture: Microservices](https://img.shields.io/badge/Architecture-Microservices-emerald.svg)](#system-architecture)
[![LangGraph: Multi--Agent](https://img.shields.io/badge/Orchestration-LangGraph-orange.svg)](#clinical-agent-workflow-langgraph)
[![Stack: Node.js%20%7C%20React%20%7C%20MongoDB%20%7C%20Redis](https://img.shields.io/badge/Stack-React%20%7C%20Node%20%7C%20Mongo%20%7C%20Redis-teal.svg)](#technology-stack)

**Medicover** is an enterprise-grade clinical triage and medical intelligence assistant. Built with a distributed microservices backend and orchestrated by **LangGraph**, it autonomously assesses patient symptoms, analyzes multimodal medical attachments (clinical imagery, PDF diagnostic lab panels, and patient videos), searches evidence-based clinical literature, and generates structured, compassionate clinical guidance.

---

## Table of Contents
1. [Core Features](#core-features)
2. [System Architecture](#system-architecture)
3. [Clinical Agent Workflow (LangGraph)](#clinical-agent-workflow-langgraph)
4. [Microservices Overview](#microservices-overview)
5. [Technology Stack](#technology-stack)
6. [Data Flow](#data-flow)
7. [Getting Started & Installation](#getting-started--installation)
8. [Environment Configuration](#environment-configuration)
9. [Project Directory Layout](#project-directory-layout)
10. [Clinical & Safety Disclaimer](#clinical--safety-disclaimer)

---

## Core Features

- **Multimodal Clinical Ingestion**:
  - **Dermatology & Imaging Analysis**: Evaluates anatomical regions, erythema, morphology, ABCDE melanoma signs, and radiological findings using multimodal LLMs.
  - **Laboratory & PDF Records Parsing**: Parses clinical laboratory panels, blood work, pathology reports, and vital markers using `pdf-parse` with multimodal fallback.
  - **Video Diagnostic Evaluation**: Assesses patient-recorded mobility, tremor, and gait observations.
  - **Parallel Multimodal Processing**: Dynamically branches multiple concurrent attachments and consolidates medical findings.
- **Dynamic Multi-Agent Triage**:
  - **Orchestrator Agent**: Detects incoming modality and routes requests down the optimal diagnostic path.
  - **Medical Chat Intake Agent**: Extracts chief complaints, symptom duration, severity, and determines diagnostic completeness.
  - **Automated Follow-Up Clarification**: Dynamically asks focused follow-up questions when patient information is insufficient to triage safely.
  - **Medical Research Agent**: Synthesizes evidence-based clinical guidelines (CDC, WHO, NICE), differentials, workups, and pharmacological classes.
  - **Response Generation Agent**: Produces clear, empathetic, structured patient consultations with warning signs and disclaimers.
  - **Safety Guardrail Audit Gate**: Pre-configured verification loop guarding against unauthorized prescription dosing, unverified remedies, and missed emergency indicators.
- **Enterprise Microservices Infrastructure**:
  - Centralized API Gateway with cookie-based session proxying and user context injection (`x-user-id`).
  - Redis-backed session memory and fast conversation caches.
  - Secure MongoDB Atlas document persistence.
  - Fluid React + Vite + Tailwind CSS frontend with modular chat subcomponents and real-time conversation synchronization.

---

## System Architecture

Medicover is organized as a decoupled, event-resilient microservice network:

```
                            +---------------------------+
                            |   React Client (Vite)     |
                            |  Redux Toolkit + Tailwind |
                            +-------------+-------------+
                                          |
                                    HTTP / REST
                                          |
                                          v
                            +---------------------------+
                            |       API Gateway         |
                            |       (Port 8000)         |
                            |  Auth, Rate-Limit, Proxy  |
                            +----+---------+---------+--+
                                 |         |         |
               +-----------------+         |         +-----------------+
               |                           |                           |
               v                           v                           v
+-----------------------------+ +---------------------+ +-------------------------------+
|     Auth Service (8001)     | |  Chat Service (8002)| |      Agent Service (8003)     |
| Firebase Admin + Redis Auth | | Cpeak / Express REST| |  LangGraph Multi-Agent Engine |
| User Session Lifecycle      | | MongoDB Persistence | |  Groq (Llama 3.3/4) & Gemini  |
+-----------------------------+ +---------------------+ +---------------+---------------+
                                                                        |
                                                    +-------------------+-------------------+
                                                    |                   |                   |
                                                    v                   v                   v
                                             (Image Processor)   (PDF Processor)     (LLM Service)
```

---

## Clinical Agent Workflow (LangGraph)

The Agent service executes a state-machine graph (`StateGraph`) built on `@langchain/langgraph`:

```mermaid
flowchart TD
    START([START]) --> inputProcessingNode[Input Processing Node]
    inputProcessingNode --> orchestratorAgent{Orchestrator Agent}

    orchestratorAgent -->|Text Query| medicalChatAgent[Medical Chat Agent]
    orchestratorAgent -->|Image| imageAnalysisNode[Image Analysis Node]
    orchestratorAgent -->|PDF Report| pdfAnalysisNode[PDF Analysis Node]
    orchestratorAgent -->|Video| videoAnalysisNode[Video Analysis Node]
    orchestratorAgent -->|Multiple Files| parallelProcessingNode[Parallel Processing Node]

    imageAnalysisNode --> contextAggregationNode[Context Aggregation Node]
    pdfAnalysisNode --> contextAggregationNode
    videoAnalysisNode --> contextAggregationNode
    parallelProcessingNode --> contextAggregationNode

    medicalChatAgent --> medicalContextPreparationNode[Medical Context Preparation Node]
    contextAggregationNode --> medicalContextPreparationNode

    medicalContextPreparationNode --> hasEnoughInfoGate{Has Enough Info?}

    hasEnoughInfoGate -->|NO: Incomplete Complaint| followUpQuestionNode[Follow-Up Question Node]
    followUpQuestionNode --> returnResponseToPatientNode[Return Response to Patient]

    hasEnoughInfoGate -->|YES: Sufficient Data| medicalResearchAgent[Medical Research Agent]
    medicalResearchAgent --> responseGenerationAgent[Response Generation Agent]
    responseGenerationAgent --> returnResponseToPatientNode

    returnResponseToPatientNode --> END([END])
```

---

## Microservices Overview

| Service | Port | Responsibilities | Key Technologies |
| :--- | :---: | :--- | :--- |
| **API Gateway** | `8000` | Single entry point, CORS handling, cookie validation, session resolution from Redis, and header enrichment (`x-user-id`). | Express, `express-http-proxy`, `cookie-parser` |
| **Auth Service** | `8001` | Firebase Admin ID token authentication, session cookie issuance, user model persistence, and Redis session indexing. | Cpeak, Firebase Admin, Redis, Mongoose |
| **Chat Service** | `8002` | Conversation lifecycle management, chat history query, and message persistence. | Cpeak, MongoDB Atlas, Mongoose |
| **Agent Service** | `8003` | LangGraph multi-agent clinical graph execution, image/PDF processing, research synthesis, and clinical generation. | `@langchain/langgraph`, LangChain, Groq, Google GenAI, Multer, `pdf-parse` |
| **Frontend** | `5173` | Responsive web UI, multimodal attachments, message bubbles, markdown formatting, conversation sidebar. | React 19, Vite, Redux Toolkit, Tailwind CSS v4, Lucide Icons |

---

## Technology Stack

- **Frontend**:
  - React 19, Vite, Redux Toolkit, React Router DOM v7
  - Tailwind CSS v4, Lucide React icons
  - Firebase Authentication Client SDK
- **Backend Services**:
  - Node.js (ESM), Express.js, Cpeak framework
  - LangChain (`@langchain/core`, `@langchain/langgraph`)
  - `@langchain/groq` (Meta Llama 3.3 70B & Llama 4 Scout)
  - `@langchain/google-genai` (Gemini 2.5 Flash)
  - `pdf-parse` v2 for diagnostic PDF document extraction
  - Multer for secure multipart clinical uploads
- **Databases & Caching**:
  - MongoDB Atlas (Conversations, Messages, Users)
  - Redis (Distributed session tracking & conversation memory)

---

## Data Flow

1. **Authentication**: User logs in via Google Popup in the frontend. The Firebase ID token is sent to `/api/v1/auth/login`. Auth Service validates with Firebase Admin, creates/updates user in MongoDB, registers a Redis session, and sets an `httpOnly` session cookie.
2. **Consultation Ingestion**:
   - The user selects or creates a conversation (`GET /api/v1/chat/create-conversation`).
   - The user submits symptoms and optional attachments (radiology images, blood lab PDFs, video clips).
3. **Gateway Dispatch**: The Gateway validates session credentials in Redis, appends `x-user-id`, and proxies the request to the Agent Service (`POST /api/v1/agent/chat`).
4. **Agent Graph Orchestration**:
   - `inputProcessingNode` cleans inputs and normalizes attachments.
   - `orchestratorAgent` detects modality.
   - Clinical attachments are analyzed concurrently (`imageAnalysisNode`, `pdfAnalysisNode`, `videoAnalysisNode`).
   - If clinical data is vague, `followUpQuestionNode` pauses for clarification.
   - If clinical data is sufficient, `medicalResearchAgent` cross-references differentials and guidelines, and `responseGenerationAgent` prepares structured guidance.
5. **Persistence & Return**: Messages are persisted to MongoDB via `/chat/save-message`, memory is synchronized in Redis, and the final response is delivered to the client.

---

## Getting Started & Installation

### Prerequisites
- **Node.js** >= v20.x
- **npm** or **yarn**
- **Redis Server** running locally (`localhost:6379`) or via cloud URI
- **MongoDB Atlas** cluster URI
- **Firebase Project** with Authentication enabled
- **API Keys**: Groq API Key and Google Generative AI API Key

### 1. Clone Repository
```bash
git clone https://github.com/your-username/medicover.git
cd medicover
```

### 2. Install Dependencies
```bash
# Gateway
cd Backend/gateway && npm install

# Auth Service
cd ../services/auth && npm install

# Chat Service
cd ../services/chat && npm install

# Agent Service
cd ../services/agent && npm install

# Frontend
cd ../../../Frontend && npm install
```

### 3. Start Microservices

You can start each service in separate terminal windows:

```bash
# Terminal 1: Redis (if local)
redis-server

# Terminal 2: Gateway (Port 8000)
cd Backend/gateway && npm run dev

# Terminal 3: Auth Service (Port 8001)
cd Backend/services/auth && npm run dev

# Terminal 4: Chat Service (Port 8002)
cd Backend/services/chat && npm run dev

# Terminal 5: Agent Service (Port 8003)
cd Backend/services/agent && npm run dev

# Terminal 6: Frontend Client (Port 5173)
cd Frontend && npm run dev
```

---

## Environment Configuration

Create a `.env` file in each respective service folder:

### `Backend/gateway/.env`
```env
PORT=8000
FRONTEND_URL=http://localhost:5173
AUTH_SERVICE_URL=http://localhost:8001
CHAT_SERVICE_URL=http://localhost:8002
AGENT_SERVICE_URL=http://localhost:8003
REDIS_URL=redis://localhost:6379
```

### `Backend/services/auth/.env`
```env
PORT=8001
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/medicover_auth
REDIS_URL=redis://localhost:6379
```
*(Also place your Firebase `serviceAccountKey.json` in `Backend/services/auth/`)*

### `Backend/services/chat/.env`
```env
PORT=8002
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/medicover_chat
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:5173
```

### `Backend/services/agent/.env`
```env
PORT=8003
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/medicover_agent
REDIS_URL=redis://localhost:6379
CHAT_SERVICE_URL=http://localhost:8002
GROQ_API_KEY=gsk_your_groq_api_key_here
GOOGLE_API_KEY=your_gemini_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
GOOGLE_MODEL=gemini-2.5-flash
```

### `Frontend/.env`
```env
VITE_SERVER_URL=http://localhost:8000/api/v1
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
```

---

## Project Directory Layout

```
medicover/
├── Backend/
│   ├── gateway/                  # Express Gateway (Port 8000)
│   │   ├── controllers/          # User resolution controller
│   │   ├── middleware/           # Cookie & auth protection
│   │   └── utils/                # Header enrichment proxies
│   ├── services/
│   │   ├── auth/                 # Auth Microservice (Port 8001)
│   │   │   ├── controllers/      # Firebase token verification & sessions
│   │   │   └── models/           # User schema
│   │   ├── chat/                 # Chat Microservice (Port 8002)
│   │   │   ├── controllers/      # Conversation & message storage
│   │   │   └── models/           # Conversation & Message schemas
│   │   └── agent/                # Agent Intelligence Service (Port 8003)
│   │       ├── agents/           # Orchestrator, Intake, Research, Response agents
│   │       ├── graph/            # LangGraph workflow & state channels
│   │       │   └── nodes/        # Processing, aggregation, gating nodes
│   │       ├── processors/       # Multimodal image, PDF, video extractors
│   │       └── services/         # Model factories (Groq & Gemini)
│   └── shared/                   # Shared Redis connection utilities
└── Frontend/                     # React + Vite Web Client
    ├── src/
    │   ├── components/
    │   │   ├── ChatArea.jsx      # Main consultation workspace
    │   │   ├── Sidebar.jsx       # Navigation & conversation history
    │   │   └── chat/             # Subcomponents (Header, Input, Bubbles, Welcome)
    │   ├── features/             # Axios API calls
    │   ├── redux/                # Store, conversationSlice, userSlice
    │   └── utils/                # Firebase client & Axios instance
```

---

## Clinical & Safety Disclaimer

> **IMPORTANT CLINICAL NOTICE**:
> Medicover is an AI-assisted informational and triage support platform. It is **not** a diagnostic medical device and does not replace direct evaluation, examination, diagnosis, or treatment by a licensed physician or certified healthcare provider. In the event of a medical emergency, severe acute pain, respiratory compromise, or neurological changes, patients should immediately contact their local emergency services (e.g., 911 or 112) or proceed to the nearest emergency department.

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
