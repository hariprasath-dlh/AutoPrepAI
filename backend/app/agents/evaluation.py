from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.impute import SimpleImputer
from sklearn.metrics import accuracy_score
import pandas as pd

def train_and_evaluate(df, target_column):
    # Ensure target_column is not None
    target_column = target_column or "churn"
    
    if target_column not in df.columns:
        return {"error": f"Target column '{target_column}' not found"}

    try:
        # ✅ Drop rows where target is NaN (Essential for model training)
        df = df.dropna(subset=[target_column])
        
        if df.empty:
            return {"error": "Target column contains only NaNs, no data to train on"}

        X = df.drop(columns=[target_column])
        y = df[target_column]

        # ✅ FINAL SAFETY: eliminate ALL NaNs
        imputer = SimpleImputer(strategy="median")
        X = pd.DataFrame(imputer.fit_transform(X), columns=X.columns)

        if len(set(y.dropna())) < 2:
             return {"error": "Target column has only one class, cannot train model"}

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42
        )

        # ✅ Smart Model Selection: Regression vs Classification
        is_regression = False
        if pd.api.types.is_numeric_dtype(y) and len(y.unique()) > 10:
            is_regression = True

        if is_regression:
            from sklearn.linear_model import LinearRegression
            from sklearn.metrics import r2_score
            model = LinearRegression()
            model.fit(X_train, y_train)
            preds = model.predict(X_test)
            score = r2_score(y_test, preds)
            metric_name = "R2 Score"
        else:
            model = LogisticRegression(max_iter=500)
            model.fit(X_train, y_train)
            preds = model.predict(X_test)
            score = accuracy_score(y_test, preds)
            metric_name = "Accuracy"

        return {
            "model": "LinearRegression" if is_regression else "LogisticRegression",
            "metric": metric_name,
            "score": float(score),
            "train_size": len(X_train),
            "test_size": len(X_test)
        }
    except Exception as e:
        return {"error": f"Model training failed: {str(e)}"}
