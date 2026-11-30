import { useState } from "react";

import { useAuth } from "../context/AuthContext";
import profileService from "../services/profileService";

function getErrorMessage(error) {
  const detail = error?.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg)
      .filter(Boolean)
      .join(", ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return error?.message || "An unexpected error occurred.";
}

export default function useProfile() {
  const { updateUser } = useAuth();

  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const [profileError, setProfileError] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  async function saveProfile(profileData) {
    setProfileSaving(true);
    setProfileError(null);

    try {
      const updatedProfile =
        await profileService.updateMyProfile(profileData);

      updateUser(updatedProfile);

      return {
        success: true,
        data: updatedProfile,
      };
    } catch (error) {
      const message = getErrorMessage(error);
      setProfileError(message);

      return {
        success: false,
        error: message,
      };
    } finally {
      setProfileSaving(false);
    }
  }

  async function changePassword(newPassword) {
    setPasswordSaving(true);
    setPasswordError(null);

    try {
      const updatedProfile =
        await profileService.updateMyPassword(newPassword);

      updateUser(updatedProfile);

      return {
        success: true,
        data: updatedProfile,
      };
    } catch (error) {
      const message = getErrorMessage(error);
      setPasswordError(message);

      return {
        success: false,
        error: message,
      };
    } finally {
      setPasswordSaving(false);
    }
  }

  function clearProfileError() {
    setProfileError(null);
  }

  function clearPasswordError() {
    setPasswordError(null);
  }

  return {
    profileSaving,
    passwordSaving,

    profileError,
    passwordError,

    saveProfile,
    changePassword,

    clearProfileError,
    clearPasswordError,
  };
}