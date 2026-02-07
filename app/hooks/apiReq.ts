import { APIS, API_BASE_URL } from "../config/config";

export const uploadResume = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(API_BASE_URL + APIS.uploadResume, {
    method: "POST",
    body: formData,
  });
  return response.json();
};
export const deleteResume = async () => {
  const response = await fetch(API_BASE_URL + APIS.deleteResume, {
    method: "DELETE",
  });
};
export const submitApplication = async (payload: any) => {
  const response = await fetch(API_BASE_URL + APIS.createApplication, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  return response.json();
};
export const verifyReferral = async (referralId: string, data: any) => {
  const response = await fetch(
    API_BASE_URL + APIS.verifyReferral + "/" + referralId,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    }
  );
  return response.json();
};
