// ============================================================
// storage.js — Upload de comprovativos
// Chongoene Computer Training Center
// ============================================================

import { app } from "./firebase.js";

import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

const storage = getStorage(app);

/**
 * Faz upload do comprovativo para o Firebase Storage
 * @param {File} file
 * @param {String} uid
 * @returns {Promise<String>} URL do ficheiro
 */
export async function uploadComprovativo(file, uid) {

    if (!file) {
        throw new Error("Nenhum ficheiro seleccionado.");
    }

    // Nome único
    const nome = Date.now() + "_" + file.name;

    // Caminho
    const storageRef = ref(
        storage,
        `comprovativos/${uid}/${nome}`
    );

    // Upload
    await uploadBytes(storageRef, file);

    // URL pública
    const url = await getDownloadURL(storageRef);

    return url;

}