import React, { useState } from "react";
import { RoleSelector } from "@/components/RoleSelector";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Shield, 
  User as UserIcon, 
  Building2, 
  ArrowRight,
  Settings,
  Wrench
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/components/LanguageProvider";
import { useDarkMode } from "@/components/DarkModeProvider";
import { useTranslations } from "@/components/translations";

export default function Welcome() {
  const { user } = useAuth();
  
  // If user is not authenticated, they shouldn't be here
  if (!user) {
    return null;
  }

  return <RoleSelector />;
}