import {
  createSlice,
  createAsyncThunk,
} from "@reduxjs/toolkit";

import { api } from "@/lib/api";

export const getHealth =
createAsyncThunk(
  "health/getHealth",

  async () => {

    const response =
      await api.get(
        "/health"
      );

    return response.data;
  }
);

interface HealthState {
  data: any;
  loading: boolean;
}

const initialState:
HealthState = {
  data: null,
  loading: false,
};

const healthSlice =
createSlice({

  name: "health",

  initialState,

  reducers: {},

  extraReducers:
(builder) => {

builder

.addCase(
getHealth.pending,

(state) => {
state.loading =
true;
},
)

.addCase(
getHealth.fulfilled,

(
state,
action,
) => {

state.loading =
false;

state.data =
action.payload;

},
)

.addCase(
getHealth.rejected,

(
state,
) => {

state.loading =
false;

},
);

},
});

export default
healthSlice.reducer;