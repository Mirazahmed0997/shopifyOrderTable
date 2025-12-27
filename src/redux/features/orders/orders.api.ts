import { baseApi } from "@/redux/baseApi";


export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
   
    orders: builder.query({
      query: () => ({
        url: "/division",
        method: "GET",
      }),
      providesTags:["ORDERS"],
      transformResponse:(res)=> res.data.data
    }),

  })
})

export const { 
    useOrdersQuery
} = ordersApi