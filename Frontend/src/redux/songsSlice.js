// src/redux/songsSlice.js
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  disponibles: [],
  misCanciones: [], // Ahora se maneja aquí
  loading: false, // Para indicar carga
  error: null, // Para manejar errores
};

export const songsSlice = createSlice({
  name: "songs",
  initialState,
  reducers: {
    setCancionesDisponibles: (state, action) => {
      state.disponibles = action.payload;
    },
    // Acción para establecer las canciones del usuario
    setCancionesUsuario: (state, action) => {
      state.misCanciones = action.payload;
    },
    // Acción para agregar una canción al estado global
    agregarCancionAlEstado: (state, action) => {
      if (!state.misCanciones.some(c => c.id === action.payload.id)) {
        state.misCanciones.push(action.payload);
      }
    },
    // Acción para eliminar una canción del estado global
    eliminarCancionDelEstado: (state, action) => {
      state.misCanciones = state.misCanciones.filter(c => c.id !== action.payload);
    },
    // Acciones para manejar el estado de carga y error
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    }
  },
});

export const { setCancionesDisponibles, setCancionesUsuario, agregarCancionAlEstado, eliminarCancionDelEstado, setLoading, setError } = songsSlice.actions;
export default songsSlice.reducer;