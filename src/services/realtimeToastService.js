import { isTauri } from "@tauri-apps/api/core";

import { REALTIME_EVENT_NAME } from "../constants/realtimeEvents";

const eventStates = new Map();
let realtimeListening = false;

function getEventState(eventType) {
  if (!eventStates.has(eventType)) {
    eventStates.set(eventType, {
      subscribers: new Set(),
      localEntityOperations: new Set(),
      localEntityIds: new Map(),
      queuedEvents: [],
    });
  }

  return eventStates.get(eventType);
}

function hasSubscribers() {
  return [...eventStates.values()].some(
    (eventState) => eventState.subscribers.size > 0,
  );
}

function playTauriNotificationSound() {
  if (!isTauri()) {
    return;
  }

  void playSound();
}

async function playSound() {
  const AudioContextConstructor = window.AudioContext;

  if (!AudioContextConstructor) {
    console.warn("Web Audio is unavailable; realtime toast sound was skipped.");
    return;
  }

  let audioContext;

  try {
    audioContext = new AudioContextConstructor();
    await audioContext.resume();

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const startTime = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(740, startTime);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.2);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.onended = () => {
      audioContext.close().catch((error) => {
        console.warn("Unable to close realtime toast audio:", error);
      });
    };
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.21);
  } catch (error) {
    console.warn("Unable to play realtime toast sound:", error);
    if (audioContext && audioContext.state !== "closed") {
      await audioContext.close().catch((closeError) => {
        console.warn("Unable to close realtime toast audio:", closeError);
      });
    }
  }
}

function dispatchEvent(eventType, realtimeEvent) {
  const eventState = getEventState(eventType);
  const entityId = realtimeEvent?.entity_id;

  if (entityId === null || entityId === undefined) {
    return;
  }

  if (eventState.localEntityIds.has(String(entityId))) {
    return;
  }

  eventState.subscribers.forEach((subscriber) => subscriber(realtimeEvent));
  playTauriNotificationSound();
}

function flushQueuedEvents(eventType) {
  const eventState = getEventState(eventType);

  if (eventState.localEntityOperations.size > 0) {
    return;
  }

  const events = eventState.queuedEvents;
  eventState.queuedEvents = [];
  events.forEach((realtimeEvent) => dispatchEvent(eventType, realtimeEvent));
}

function handleRealtimeEvent(event) {
  const realtimeEvent = event.detail;
  const eventType = realtimeEvent?.type;
  const eventState = eventStates.get(eventType);

  if (!eventState || eventState.subscribers.size === 0) {
    return;
  }

  if (eventState.localEntityOperations.size > 0) {
    eventState.queuedEvents.push(realtimeEvent);
    return;
  }

  dispatchEvent(eventType, realtimeEvent);
}

function startRealtimeListening() {
  if (realtimeListening) {
    return;
  }

  realtimeListening = true;
  window.addEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
}

function stopRealtimeListening() {
  if (!realtimeListening || hasSubscribers()) {
    return;
  }

  realtimeListening = false;
  window.removeEventListener(REALTIME_EVENT_NAME, handleRealtimeEvent);
}

export function subscribeToRealtimeToast(eventType, subscriber) {
  const eventState = getEventState(eventType);
  eventState.subscribers.add(subscriber);
  startRealtimeListening();

  return () => {
    eventState.subscribers.delete(subscriber);
    stopRealtimeListening();
  };
}

export function beginLocalEntityAction(eventType) {
  const eventState = getEventState(eventType);
  const operationId = Symbol(`local-${eventType}`);
  eventState.localEntityOperations.add(operationId);
  return operationId;
}

export function completeLocalEntityAction(eventType, operationId, entityId) {
  const eventState = getEventState(eventType);

  if (!eventState.localEntityOperations.delete(operationId)) {
    return;
  }

  if (entityId !== null && entityId !== undefined) {
    const id = String(entityId);
    const previousTimeout = eventState.localEntityIds.get(id);

    if (previousTimeout) {
      window.clearTimeout(previousTimeout);
    }

    const timeout = window.setTimeout(() => {
      eventState.localEntityIds.delete(id);
    }, 60_000);

    eventState.localEntityIds.set(id, timeout);
  }

  flushQueuedEvents(eventType);
}

export function failLocalEntityAction(eventType, operationId) {
  const eventState = getEventState(eventType);
  eventState.localEntityOperations.delete(operationId);
  flushQueuedEvents(eventType);
}
