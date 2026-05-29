import { useEffect } from "react";
import {
  useDispatch,
  useSelector,
} from "react-redux";

import type {
  RootState,
  AppDispatch,
} from "@/store/store";

import {
  getHealth,
} from "@/store/healthSlice";

export default function HealthCheck() {

  const dispatch =
      useDispatch<AppDispatch>();

  const {
    data,
    loading,
  } =
      useSelector(
        (
          state:
          RootState
        ) =>
          state.health
      );

  useEffect(() => {
    dispatch(
      getHealth()
    );
  }, []);

  return (
    <div
      style={{
        height:
          "100vh",

        display:
          "flex",

        justifyContent:
          "center",

        alignItems:
          "center",

        flexDirection:
          "column",
      }}
    >

      {
        loading
            ?

            <h1>
              Loading...
            </h1>

            :

            <div>

              <h1
                style={{
                  fontWeight:
                    "bold",

                  textAlign:
                    "center",
                }}
              >
                {
                  data?.status
                }
              </h1>

              <h2
                style={{
                  textAlign:
                    "center",
                }}
              >
                {
                  data?.service
                }
              </h2>

              <p
                style={{
                  textAlign:
                    "center",
                }}
              >
                {
                  data?.timestamp
                }
              </p>

            </div>
      }

    </div>
  );
}