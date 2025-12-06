const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.set("view engine", "ejs");

// 🔗 Conexión a MongoDB Atlas
const uri = "mongodb+srv://75050055:spiderman12@clustercertus.jn2owcd.mongodb.net/estudiantes?appName=ClusterCertus";

mongoose.connect(uri)
    .then(() => console.log("✅ Mongo conectado"))
    .catch(err => console.error("❌ Error al conectar Mongo:", err));

// 📌 MODELO CON DNI Y VALIDACIONES BÁSICAS
const studentSchema = new mongoose.Schema({
    nombres: { type: String, required: true },
    apellidos: { type: String, required: true },
    dni: { type: String, required: true },
    email: { type: String, required: true },
    cursos: { type: [String], required: true }
});

const Student = mongoose.model("students", studentSchema);

// 👉 Función para validar correo
const esCorreoValido = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
};

// 🟢 LISTA DE ESTUDIANTES
app.get("/", async (req, res) => {
    const estudiantes = await Student.find();
    res.render("index", { estudiantes });
});

// 🟢 FORMULARIO CREAR
app.get("/crear", (req, res) => {
    res.render("crear", { error: null, formData: {} });
});

// 🟢 GUARDAR NUEVO ESTUDIANTE
app.post("/guardar", async (req, res) => {
    let { nombres, apellidos, dni, email } = req.body;
    let cursos = req.body.cursos;

  // Normalizar cursos: puede ser string o array
    if (!Array.isArray(cursos)) {
    cursos = [cursos].filter(Boolean);
    }

    const formData = { nombres, apellidos, dni, email, cursos };

    if (!nombres || !apellidos || !dni || !email || cursos.length === 0 || !esCorreoValido(email)) {
    return res.render("crear", {
        error: "Completa todos los campos, elige al menos un curso y asegúrate de que el correo sea válido.",
        formData
    });
    }

    await Student.create({ nombres, apellidos, dni, email, cursos });
    res.redirect("/");
});

// 🟢 FORMULARIO EDITAR
app.get("/editar/:id", async (req, res) => {
    const estudiante = await Student.findById(req.params.id);
    if (!estudiante) return res.redirect("/");

    res.render("editar", {
    error: null,
    formData: {
        id: estudiante._id,
        nombres: estudiante.nombres,
        apellidos: estudiante.apellidos,
        dni: estudiante.dni,
        email: estudiante.email,
        cursos: estudiante.cursos
    }
    });
});

// 🟢 GUARDAR CAMBIOS (EDITAR)
app.post("/editar/:id", async (req, res) => {
    let { nombres, apellidos, dni, email } = req.body;
    let cursos = req.body.cursos;

    if (!Array.isArray(cursos)) {
    cursos = [cursos].filter(Boolean);
    }

    const formData = { id: req.params.id, nombres, apellidos, dni, email, cursos };

    if (!nombres || !apellidos || !dni || !email || cursos.length === 0 || !esCorreoValido(email)) {
    return res.render("editar", {
        error: "Completa todos los campos, elige al menos un curso y asegúrate de que el correo sea válido.",
        formData
    });
    }

    await Student.findByIdAndUpdate(req.params.id, {
    nombres,
    apellidos,
    dni,
    email,
    cursos
    });

    res.redirect("/");
});

// 🟢 ELIMINAR
app.post("/eliminar/:id", async (req, res) => {
    await Student.findByIdAndDelete(req.params.id);
    res.redirect("/");
});

app.listen(3000, () => console.log("🚀 Servidor corriendo en http://localhost:3000"));