import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Layout from "@/components/Layout"
import { AuthProvider } from "@/context/AuthContext";
import { AlertProvider } from "@/context/AlertContext";
import { UserDataProvider } from "@/context/UserDataContext";

export default function App({ Component, pageProps }: AppProps) {
  return <>
  <AuthProvider>
    <AlertProvider>
      <Layout>
        <Component {...pageProps} />
      </Layout>
    </AlertProvider>
  </AuthProvider>
  </>
}
