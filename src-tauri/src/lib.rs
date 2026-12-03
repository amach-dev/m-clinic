#[cfg_attr(mobile, tauri::mobile_entry_point)]
use std::net::UdpSocket;
use std::time::{Duration, Instant};

#[derive(serde::Deserialize)]
struct DiscoveryResponse {
    service: String,
    protocol: u8,
    api_port: u16,
}

#[tauri::command]
async fn discover_clinic_server() -> Result<String, String> {
    tauri::async_runtime::spawn_blocking(|| {
        const DISCOVERY_PORT: u16 = 45871;
        const REQUEST: &[u8] = b"MCLINIC_DISCOVER_V1";

        let socket = UdpSocket::bind("0.0.0.0:0")
            .map_err(|e| format!("UDP bind failed: {e}"))?;

        socket.set_broadcast(true)
            .map_err(|e| format!("Broadcast setup failed: {e}"))?;

        socket.send_to(
            REQUEST,
            ("255.255.255.255", DISCOVERY_PORT),
        )
        .map_err(|e| format!("Discovery request failed: {e}"))?;

        let deadline = Instant::now() + Duration::from_secs(3);
        let mut buffer = [0u8; 1024];

        loop {
            let remaining =
                deadline.saturating_duration_since(Instant::now());

            if remaining.is_zero() {
                break;
            }

            socket.set_read_timeout(Some(remaining))
                .map_err(|e| format!("Socket timeout setup failed: {e}"))?;

            match socket.recv_from(&mut buffer) {
                Ok((size, sender)) => {
                    let response: DiscoveryResponse =
                        match serde_json::from_slice(&buffer[..size]) {
                            Ok(data) => data,
                            Err(_) => continue,
                        };

                    if response.service != "m-clinic"
                        || response.protocol != 1
                        || response.api_port == 0
                    {
                        continue;
                    }

                    return Ok(format!(
                        "http://{}:{}",
                        sender.ip(),
                        response.api_port
                    ));
                }

                Err(error)
                    if error.kind() == std::io::ErrorKind::TimedOut
                        || error.kind() == std::io::ErrorKind::WouldBlock =>
                {
                    break;
                }

                Err(error) => {
                    return Err(format!("Discovery failed: {error}"));
                }
            }
        }

        Err(
            "لم يتم العثور على خادم m-clinic في الشبكة المحلية."
                .to_string()
        )
    })
    .await
    .map_err(|e| format!("Discovery task failed: {e}"))?
}
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_sql::Builder::new().build())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            discover_clinic_server
        ])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}