🚀 AutoPrepAI – Autonomous Data Cleaning & Feature Engineering Agent

AutoPrepAI is an end-to-end autonomous data preprocessing system that transforms raw, messy CSV datasets into machine-learning-ready data with minimal human intervention.
It automatically profiles datasets, applies intelligent cleaning strategies, performs feature engineering, and evaluates a baseline ML model through a unified pipeline.

This project focuses on correctness, robustness, and real-world reliability, rather than just model accuracy.

✨ Key Features

📊 Automated data profiling and issue detection

🧹 Intelligent missing value handling and outlier treatment

🧠 Safe feature engineering with strict target leakage prevention

🧪 Robust evaluation pipeline with NaN-proof model training

🔁 End-to-end autonomous workflow:
Analyze → Clean → Feature Engineer → Evaluate

🌐 Integrated frontend and backend for interactive execution

⚙️ Single-command startup for local development

🏗️ System Architecture

Frontend

Upload CSV datasets

Select modeling objective and target column

Visualize cleaning logs, data previews, and evaluation metrics

Backend

Profiles raw datasets

Decides cleaning strategies autonomously

Executes deterministic data cleaning

Performs feature engineering safely

Trains and evaluates a baseline ML model

🛠️ Tech Stack
Backend

FastAPI

Pandas

NumPy

Scikit-learn

Frontend

React

Vite

TypeScript

Machine Learning

Logistic Regression (baseline model)

StandardScaler

One-hot encoding

Median imputation

📂 Project Structure
AutoPrepAI/
│
├── backend/
│   ├── app/
│   │   ├── agents/        # Cleaning, feature engineering, evaluation logic
│   │   ├── utils/         # JSON safety utilities
│   │   └── main.py        # FastAPI application
│   └── venv/              # Python virtual environment (ignored in Git)
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── services/      # API service layer
│   │   └── store/         # State management
│   └── package.json
│
├── run_autoprepai.ps1     # Single-command startup (Windows)
├── run_autoprepai.bat
├── README.md
└── .gitignore

▶️ How to Run the Project Locally
Prerequisites

Python 3.10+

Node.js 18+

Git

1️⃣ Clone the Repository
git clone https://github.com/YOUR_USERNAME/AutoPrepAI.git
cd AutoPrepAI

2️⃣ Run with a Single Command (Recommended)
./run_autoprepai.ps1


This will:

Start the FastAPI backend

Start the React frontend

Open the application in the browser

3️⃣ Manual Run (Optional)

Backend

cd backend
.\venv\Scripts\activate
uvicorn app.main:app --reload


Frontend

cd frontend
npm install
npm run dev

📊 How the Pipeline Works

Data Profiling

Detects data types, missing values, and potential issues

Data Cleaning

Drops identifier columns

Handles missing values

Caps outliers

Ensures schema consistency

Feature Engineering

Separates target column safely

One-hot encodes categorical features

Scales numeric features

Prevents target leakage

Model Evaluation

Trains a baseline ML model

Ensures no NaNs reach the model

Returns evaluation metrics

🎯 Use Cases

Machine learning data preprocessing automation

Educational demonstration of real-world ML pipelines

Hackathon and portfolio projects

ML pipeline correctness validation

⭐ What Makes AutoPrepAI Different

Focuses on pipeline correctness, not just accuracy

Handles large, noisy real-world datasets safely

Prevents target leakage explicitly

Robust against NaNs, malformed inputs, and schema issues

Designed like a production-oriented ML system

📌 Future Improvements

Support for regression and time-series models

Feature importance visualization

Model selection and comparison

Dataset versioning and export
