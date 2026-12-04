import { createSlice } from "@reduxjs/toolkit";

const connectionsSlice = createSlice({
  name: "connections",
  initialState: null,
  reducers: {
    getConnections: (state, action) => action.payload,
    removeConnections: () => null,
  },
});

export const { getConnections, removeConnections } = connectionsSlice.actions;
export default connectionsSlice.reducer;
