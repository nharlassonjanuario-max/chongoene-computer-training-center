const { onCall } = require("firebase-functions/v2/https");
const admin = require("firebase-admin");

admin.initializeApp();

exports.criarAluno = onCall(async (request) => {

    const dados = request.data;

    const email = dados.email;
    const password = dados.password;
    const nome = dados.nome;

    try {

        const user = await admin.auth().createUser({
            email: email,
            password: password,
            displayName: nome
        });

        return {
            sucesso: true,
            uid: user.uid
        };

    } catch (erro) {

        return {
            sucesso: false,
            erro: erro.message
        };

    }

});