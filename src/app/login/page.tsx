"use client";

import React, { useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Stethoscope } from "lucide-react";

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/';

  useEffect(() => {
    // If user is already authenticated, redirect them to their intended destination
    const token = localStorage.getItem('prontivus_access_token');
    if (token) {
      router.push(redirectTo);
    }
  }, [router, redirectTo]);

  const handlePortalLogin = () => {
    const redirectUrl = redirectTo.startsWith('/portal') ? redirectTo : '/portal';
    router.push(`/portal/login?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  const handleDashboardLogin = () => {
    // For staff dashboard, redirect to dashboard login
    const redirectUrl = redirectTo.startsWith('/portal') ? '/' : redirectTo;
    router.push(`/portal/login?redirect=${encodeURIComponent(redirectUrl)}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center flex flex-col items-center">
          <Image
            src={"/Logo/Prontivus Horizontal Transparents.png"}
            alt="Prontivus"
            width={400}
            height={80}
            priority
            style={{ height: 80, width: "auto" }}
          />
          <p className="text-sm text-gray-500 mt-2">Prontivus — Cuidado inteligente</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Patient Portal Login */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handlePortalLogin}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-2xl">Patient Portal</CardTitle>
              <CardDescription>
                Access your medical records, book appointments, and manage your healthcare
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button className="w-full" onClick={handlePortalLogin}>
                Login as Patient
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          {/* Staff Dashboard Login */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={handleDashboardLogin}>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Stethoscope className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl">Staff Dashboard</CardTitle>
              <CardDescription>
                Manage patients, appointments, billing, and clinic operations
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button className="w-full" onClick={handleDashboardLogin}>
                Login as Staff
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center text-sm text-muted-foreground">
          <p>
            Both patients and staff use the same login system. 
            Your role will be determined after authentication.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
