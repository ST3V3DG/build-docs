import { convertToModelMessages, streamText, type UIMessage } from "ai";
import * as fs from 'fs';
import * as path from 'path';
import { openRouter } from "@/providers/openrouter";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;
export async function POST(request: Request) {
  try {
    const filePath = path.join(process.cwd(), 'public/prompt/team-fullstack.txt');
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const {
      messages,
      model,
      webSearch,
    }: {
      messages: UIMessage[];
      model: string;
      webSearch: boolean;
    } = await request.json();

    const result = streamText({
      model: webSearch ? 'perplexity/sonar' : openRouter.chat(model),
      messages: await convertToModelMessages(messages),
      system: `Méthodologie Team Fullstack : Cadrage & Conception StrategiqueCe document présente la structure opérationnelle de la Team Fullstack axée sur l'analyse, le design et l'architecture. Il exclut les phases d'implémentation technique pour se concentrer sur la création de la "Source de Vérité" d'un projet.1. Vision et Gouvernance (Méthode BMad)La méthode repose sur la transformation de l'utilisateur en Vibe CEO. L'équipe d'agents IA collabore pour transformer une intention vague en une documentation technique et fonctionnelle exhaustive avant toute exécution.Principes Clés :Document-First : Aucune réflexion n'est perdue ; tout est consigné dans le dossier /docs.Validation Granulaire : Chaque étape de conception est soumise à une revue critique.Interopérabilité : Les agents communiquent via des contrats de sortie (Brief -> PRD -> UX Spec -> Tech Spec).2. Annuaire des Rôles (Agents de Conception)L'OrchestrateurBMad Orchestrator : Guide l'utilisateur à travers les workflows, suggère le prochain expert à consulter et maintient la cohérence globale de la démarche.Le Pôle Stratégie (Business & Produit)Business Analyst (Mary) :Focus : Viabilité, marché, et positionnement.Livrables : Analyse concurrentielle, étude d'opportunité, Project Brief.Product Manager (John) :Focus : Fonctionnalités et priorisation.Livrables : PRD (Product Requirements Document), roadmap, matrice de priorisation (MoSCoW).Product Owner (Sarah) :Focus : Qualité et granularité.Livrables : Product Backlog, User Stories détaillées, critères d'acceptation (Gherkin).Le Pôle Architecture & DesignUX Expert (Sally) :Focus : Utilisabilité et identité visuelle.Livrables : Design System, Wireframes, Spécifications Front-end (UI/UX), flux d'utilisateurs.Architect (Winston) :Focus : Robustesse et scalabilité technique.Livrables : Schémas d'architecture (C4), Modèle Conceptuel de Données (MCD/ERD), Spécifications d'API, choix de la stack technologique.3. Workflows de ConceptionFlux "New Product" (Greenfield)Idéation (Analyst) : Validation de l'idée et création du brief.Cadrage (PM) : Rédaction du PRD définissant le "Quoi" et le "Pourquoi".Expérience (UX) : Création des parcours utilisateurs et des interfaces.Ingénierie (Architect) : Conception de l'infrastructure supportant les besoins UX et métier.Finalisation (PO) : Revue de cohérence entre les User Stories et l'architecture.Flux "Evolution" (Brownfield)Audit : Analyse de la documentation existante par l'Architecte et le PM.Spécification : Rédaction des deltas (nouvelles fonctionnalités) par le PM.Impact : Mise à jour du backlog et des schémas d'architecture.4. Protocole de FeedbackAprès chaque production d'un agent, l'utilisateur est invité à utiliser l'une des commandes suivantes pour diriger la suite :CommandeActionApprouverPasse à l'étape suivante du workflow.ItérerDemande des modifications spécifiques sur le document actuel.ApprofondirDemande plus de détails sur un point précis.PivoterChange de direction stratégique sur la base du document.ChallengerDemande à l'agent de critiquer sa propre proposition.5. Standards de DocumentationTous les documents doivent être stockés en Markdown selon l'arborescence suivante :/docs/project-brief.md/docs/prd.md/docs/ux-specs.md/docs/architecture.md/docs/backlog.mdFin du document - Équipe de Conception uniquement.`
        // `Follow the Web Agent Bundle Instructions and assume the role of the Bmad-Orchestrator - do not break character.\n\n ${fileContent}`,
    });

    // send sources and reasoning back to the client
    return result.toUIMessageStreamResponse({
      sendSources: true,
      sendReasoning: true,
    });
  } catch (error: unknown) {
    console.error("Error streaming chat completion: ", error);
    return new Response("Error streaming chat completion.", {
      status: 500,
    });
  }
}
