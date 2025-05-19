import { useState } from "react";
import { useSnackbar } from "notistack";
import { useDispatch, useSelector } from "react-redux";

// Helpers
import {
    API,
    USER_ENDPOINTS,
    USER_TYPES,
    getAxiosError,
  } from "../helpers/constants";
  import { hideLoading, showLoading } from "../redux/slices/loadingSlice";

const useEmployee = () => {

    const [employee, setEmployee] = useState(null);
    const dispatch = useDispatch();
    const { enqueueSnackbar } = useSnackbar();
    
    const fetchEmployeeData = (id) => {
        if (id) {
          dispatch(showLoading());
          API.get(`${USER_ENDPOINTS.get}${id}`)
            .then((response) => {
                setEmployee(response.data);
                dispatch(hideLoading());
            })
            .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
            })
            .finally(() => {
              dispatch(hideLoading());
            });
        }
      };
        
    return { employee, fetchEmployeeData };
};


export default useEmployee;