import { AppProps } from "next/app"
import Head from "next/head"
import { useRouter } from "next/router"
import React, { useEffect, useState } from "react"
import { CookiesProvider } from "react-cookie"
import Modal from "react-modal"
import { ToastContainer } from "react-toastify"

import Layout from "@/components/wrapper/Layout"
import { SessionProvider } from "@/contexts/SessionContext"
import "@/styles/base/base.css"
import "@/styles/base/global.css"
import "@/styles/base/globals.css"
import "@/styles/base/theme.css"
import "@/styles/css/fonts.css"
import Loader from "@/views/Loader"
import "react-toastify/dist/ReactToastify.css"

Modal.setAppElement("#__next")

const App = ({ Component, pageProps }: AppProps) => {
  const { events } = useRouter()
  const [isLoader, setIsLoader] = useState(false)

  useEffect(() => {
    const onStart = () => setIsLoader(true)
    const onEnd = () => setIsLoader(false)
    events.on("routeChangeStart", onStart)
    events.on("routeChangeComplete", onEnd)
    events.on("routeChangeError", onEnd)
    return () => {
      events.off("routeChangeStart", onStart)
      events.off("routeChangeComplete", onEnd)
      events.off("routeChangeError", onEnd)
    }
  }, [events])

  return (
    <>
      <Head>
        <meta charSet="utf-8" />
        <meta
          content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0, viewport-fit=cover"
          name="viewport"
        />
        <meta content="#000000" name="theme-color" />
        <meta content="The Scandinavian Method" name="description" />

        <meta content="The Scandinavian Method" property="og:title" />
        <meta content="The Scandinavian Method" property="og:description" />
        <meta content="" property="og:image" />
        <meta content="The Scandinavian Method" property="og:site_name" />

        <meta content="The Scandinavian Method" name="twitter:title" />
        <meta content="The Scandinavian Method" name="twitter:description" />
        <meta content="" name="twitter:image" />
        <meta content="summary_large_image" name="twitter:card" />

        <meta content="0F13FDC1F856EEC11AEF1C1A0D9B8328" name="msvalidate.01" />
      </Head>
      <CookiesProvider>
        <SessionProvider>
          <Layout>{isLoader ? <Loader /> : <Component {...pageProps} />}</Layout>
        </SessionProvider>
      </CookiesProvider>
      <ToastContainer
        autoClose={5000}
        className="z-50"
        hideProgressBar={false}
        newestOnTop={false}
        position="bottom-right"
        rtl={false}
        closeOnClick
        draggable
        pauseOnFocusLoss
        pauseOnHover
      />
    </>
  )
}

export default App
