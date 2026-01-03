import pandas as pd
from sklearn.preprocessing import StandardScaler


def engineer_features(df, target_column):
    logs = []
    
    # Ensure target_column is not None
    target_column = target_column or "churn"
    
    if target_column not in df.columns:
        logs.append(f"ERROR: Target column '{target_column}' missing")
        return df, logs

    # Separate target FIRST
    y = df[target_column]
    X = df.drop(columns=[target_column])
    logs.append(f"Separated target column '{target_column}'")

    # One-hot encode categoricals
    categorical_cols = X.select_dtypes(include=["object"]).columns.tolist()
    if categorical_cols:
        X = pd.get_dummies(X, columns=categorical_cols, drop_first=True)
        logs.append(f"One-hot encoded columns: {categorical_cols}")

    # Scale numeric features (EXCLUDES target by design)
    numeric_cols = X.select_dtypes(include=["int64", "float64"]).columns.tolist()
    if numeric_cols:
        scaler = StandardScaler()
        X[numeric_cols] = scaler.fit_transform(X[numeric_cols])
        logs.append(f"Standard scaled numeric columns: {numeric_cols}")

    # Reattach target UNCHANGED
    X[target_column] = y.values

    return X, logs
