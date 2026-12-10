// Niente finestra del terminale su Windows nella versione finale (non togliere)
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
  finanze_lib::run();
}
