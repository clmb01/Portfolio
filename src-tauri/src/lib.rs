// Finanze come app (Tauri 2): la finestra mostra gli stessi file del sito, copiati in dist/.
// 09/12/2026: primo passo. Prossimi: archivio cifrato e impronta gestiti qui in Rust.
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      // registro dei messaggi solo durante lo sviluppo
      if cfg!(debug_assertions) {
        app.handle().plugin(tauri_plugin_log::Builder::default().level(log::LevelFilter::Info).build())?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("impossibile avviare Finanze");
}
