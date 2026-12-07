

# MENA24 – Project Structure

## Project Overview
MENA24 is a university graduation project focused on AI-powered geopolitical event analysis in the Middle East and North Africa (MENA) region.

The system combines Natural Language Processing (NLP), machine learning, and geospatial techniques to process geopolitical text and extract meaningful information.

## Main Components

### 1. Data Ingestion
Responsible for collecting and preparing geopolitical text data for further processing.

### 2. AI Models
The AI layer includes several model components:

- **Event Classification:** Categorizes geopolitical events.
- **Severity Analysis:** Estimates the severity level of detected events.
- **Named Entity Recognition (NER):** Extracts relevant entities from Arabic text.
- **Role Extraction:** Identifies roles and relationships mentioned in text.

### 3. Event Engine
Processes extracted information and organizes it into structured geopolitical events.

### 4. Intelligence Engine
Combines event information to support analysis and intelligence generation.

### 5. Knowledge Graph
Organizes entities and their relationships to represent connections between geopolitical events and actors.

### 6. Geospatial Engine
Connects extracted geographic references with location information.

### 7. AI Briefing
Supports the generation of concise analytical summaries from processed information.

### 8. Dashboard
Provides a visual interface for displaying project information and analysis results.

## Technologies
- Python
- FastAPI
- PyTorch
- Hugging Face Transformers
- Pandas
- NumPy
- React
- TypeScript

## Repository Notes
This repository contains selected source files from the graduation project.

Some components, datasets, and trained model weights are not included. The frontend currently contains demonstration elements, and the repository is not presented as a fully deployed production system.

