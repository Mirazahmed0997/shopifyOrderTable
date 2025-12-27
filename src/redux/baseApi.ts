import {createApi, fetchBaseQuery} from "@reduxjs/toolkit/query/react"
// import axiosBaseQuery from "./AxiosBaseQuery"


export const baseApi=createApi({
    reducerPath:"baseApi",
    baseQuery: fetchBaseQuery({baseUrl:"http://localhost:3000", credentials:"include"}),
    // baseQuery: axiosBaseQuery(),
    tagTypes:["USER","TOUR","DIVISION","BOOKING","ORDERS"],
    endpoints: ()=>({}),
})