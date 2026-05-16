const URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

const parseError = async (res: Response) => {
  let payload: any = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  const detail = payload?.detail;
  if (typeof detail === "string") {
    throw new Error(detail);
  }
  if (detail?.message) {
    const missing = Array.isArray(detail.missing_columns) ? ` Missing: ${detail.missing_columns.join(", ")}` : "";
    throw new Error(`${detail.message}${missing}`);
  }
  throw new Error(`Request failed with status ${res.status}`);
};

export const trainModel = async (formData: FormData) => {
  const res = await fetch(`${URL}/train-model`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    await parseError(res);
  }

  return res.json();
};

export const analytics = async () => {
  const res = await fetch(`${URL}/analytics`, {
    method: "GET",
  });

  if (!res.ok) {
    await parseError(res);
  }

  return res.json();
};
