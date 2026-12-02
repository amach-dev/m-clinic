import { useCallback, useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { getCurrentUser } from "../services/authService";
import profileService from "../services/profileService";
import {
  REALTIME_EVENT_NAME,
  REALTIME_EVENTS,
} from "../constants/realtimeEvents";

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

  const refreshCurrentUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser();
      updateUser(currentUser);
    } catch (error) {
      setProfileError(getErrorMessage(error));
    }
  }, [updateUser]);

  useEffect(() => {
    const userEventTypes = new Set([
      REALTIME_EVENTS.USERS_PERMISSIONS_UPDATED,
      REALTIME_EVENTS.USERS_UPDATED,
    ]);

    const handleRealtimeEvent = (event) => {
      if (!userEventTypes.has(event.detail?.type)) {
        return;
      }

      refreshCurrentUser();
    };

    window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);

    return () => {
      window.removeEventListener(
        REALTIME_EVENT_NAME,
        handleRealtimeEvent,
      );
    };
  }, [refreshCurrentUser]);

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