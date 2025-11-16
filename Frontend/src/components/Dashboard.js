// src/components/usuario/DashboardUsuario.js
import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setCancionActual, stop } from "../../redux/playerSlice";
import { setCancionesUsuario, agregarCancionAlEstado, eliminarCancionDelEstado, setLoading, setError } from "../../redux/songsSlice"; // Nuevas acciones
import BuscadorCanciones from "./BuscadorCanciones";
import ListaCanciones from "./ListaCanciones";
import Reproductor from "./Reproductor";
import "./DashboardUsuario.css";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import api from "../../api"; // Importar la instancia de axios configurada

const DashboardUsuario = () => {
  const dispatch = useDispatch();
  const currentSong = useSelector((state) => state.player.cancionActual);
  const reproduciendo = useSelector((state) => state.player.reproduciendo);
  // 🔹 Obtener mis canciones desde Redux
  const misCancionesRedux = useSelector((state) => state.songs.misCanciones);
  const loadingMisCanciones = useSelector((state) => state.songs.loading); // Nuevo estado de carga
  const errorMisCanciones = useSelector((state) => state.songs.error); // Nuevo estado de error

  const [canciones, setCanciones] = useState([]); // Canciones disponibles
  // 🔹 Eliminar estado local de misCanciones
  // const [misCanciones, setMisCanciones] = useState([]);
  const navigate = useNavigate();

  // 🔹 Cargar mis canciones desde la API al montar el componente
  useEffect(() => {
    const fetchMisCanciones = async () => {
      dispatch(setLoading(true));
      dispatch(setError(null)); // Limpiar error previo
      try {
        // 🔹 Llamar a la API para obtener mis canciones
        const response = await api.get('/user/songs'); // Endpoint que debes crear en Laravel
        // 🔹 Despachar acción para guardarlas en Redux
        dispatch(setCancionesUsuario(response.data));
      } catch (err) {
        console.error("Error al obtener mis canciones:", err);
        dispatch(setError(err.response?.data?.message || "Error al cargar tus canciones."));
        // Opcional: manejar diferentes códigos de error (401, 500, etc.)
      } finally {
        dispatch(setLoading(false));
      }
    };

    fetchMisCanciones();

    // 🔹 Simulación de canciones disponibles (puedes reemplazar por una llamada a API)
    setCanciones([
      {
        id: 1,
        titulo: "Shape of You",
        artista: "Ed Sheeran",
        imagen: "/img1.jpg",
        audio: "/song1.mp3",
      },
      {
        id: 2,
        titulo: "Blinding Lights",
        artista: "The Weeknd",
        imagen: "/img2.jpg",
        audio: "/song2.mp3",
      },
    ]);
  }, [dispatch]); // Agregar dispatch como dependencia

  const manejarBusqueda = (termino) => {
    console.log("Buscando:", termino);
    // Aquí podrías filtrar canciones o buscar en tu backend
  };

  // 🔹 Actualizar la función agregarCancion para llamar a la API y Redux
  const agregarCancion = async (cancion) => {
    try {
      // 🔹 Llamar a la API para agregar la canción al usuario
      await api.post('/user/songs', { song_id: cancion.id }); // Endpoint que debes crear en Laravel
      // 🔹 Despachar acción para actualizar el estado en Redux
      dispatch(agregarCancionAlEstado(cancion));
      console.log("Canción agregada:", cancion.titulo);
    } catch (err) {
      console.error("Error al agregar canción:", err);
      alert("No se pudo agregar la canción. Inténtalo de nuevo.");
      // Opcional: manejar diferentes códigos de error
    }
  };

  // 🔹 Actualizar la función eliminarCancion para llamar a la API y Redux
  const eliminarCancion = async (id) => {
    try {
      // 🔹 Llamar a la API para eliminar la canción del usuario
      await api.delete(`/user/songs/${id}`); // Endpoint que debes crear en Laravel
      // 🔹 Despachar acción para actualizar el estado en Redux
      dispatch(eliminarCancionDelEstado(id));
      // 🔹 Si la canción eliminada era la que se estaba reproduciendo, detenerla
      if (currentSong && currentSong.id === id) {
        dispatch(stop());
      }
      console.log("Canción eliminada con ID:", id);
    } catch (err) {
      console.error("Error al eliminar canción:", err);
      alert("No se pudo eliminar la canción. Inténtalo de nuevo.");
      // Opcional: manejar diferentes códigos de error
    }
  };

  const reproducirCancion = (cancion) => {
    dispatch(setCancionActual(cancion));
  };

  const cerrarSesion = () => {
    Cookies.remove("session");
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    navigate("/login");
  };

  // 🔹 Mostrar estado de carga o error
  if (loadingMisCanciones) {
    return <div className="dashboard-usuario">Cargando tus canciones...</div>;
  }

  if (errorMisCanciones) {
    return <div className="dashboard-usuario">Error: {errorMisCanciones}</div>;
  }

  return (
    <div className="dashboard-usuario">
      <div className="dashboard-header">
        <h2>🎵 Dashboard del Usuario</h2>
        <button className="btn-cerrar-sesion" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
      <BuscadorCanciones onBuscar={manejarBusqueda} />
      <section>
        <h3>Canciones disponibles</h3>
        <ListaCanciones
          canciones={canciones}
          onAgregar={agregarCancion} // Pasar la nueva función
          onReproducir={reproducirCancion}
        />
      </section>
      <section>
        <h3>Mis canciones</h3>
        <ListaCanciones
          canciones={misCancionesRedux} // 🔹 Usar las canciones de Redux
          onEliminar={eliminarCancion} // Pasar la nueva función
          onReproducir={reproducirCancion}
        />
      </section>
      {currentSong && (
        <div className="reproductor-container">
          <Reproductor />
        </div>
      )}
    </div>
  );
};

export default DashboardUsuario;