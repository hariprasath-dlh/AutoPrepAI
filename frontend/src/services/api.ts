const BASE_URL = "http://127.0.0.1:8000";

/**
 * Analyzes the dataset to get profile and cleaning strategy.
 * @param {File} file 
 */
export async function analyzeDataset(file: File) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${BASE_URL}/analyze`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Analyze failed: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Cleans the dataset using the provided strategy.
 * @param {File} file 
 * @param {Object} strategy 
 */
export async function cleanDataset(file: File, strategy: any) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("strategy", JSON.stringify(strategy));

    const response = await fetch(`${BASE_URL}/clean`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Clean failed: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Generates features based on the strategy and target column.
 * @param {File} file 
 * @param {Object} strategy 
 * @param {string} targetColumn 
 */
export async function generateFeatures(file: File, strategy: any, targetColumn: string | null) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("strategy", JSON.stringify(strategy));
    if (targetColumn) {
        formData.append("target_column", targetColumn);
    }

    const response = await fetch(`${BASE_URL}/features`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        throw new Error(`Feature generation failed: ${response.statusText}`);
    }

    return response.json();
}

/**
 * Evaluates the model based on the processed data and target column.
 * @param {any[]} data - The processed data (list of records)
 * @param {string} targetColumn 
 */
export async function evaluateModel(data: any[], targetColumn: string) {
    const payload = {
        data: data,
        target: targetColumn
    };

    const response = await fetch(`${BASE_URL}/evaluate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        throw new Error(`Evaluation failed: ${response.statusText}`);
    }

    return response.json();
}
