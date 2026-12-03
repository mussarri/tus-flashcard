"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Brain } from "lucide-react";
import { api } from "../../../lib/api";

type KnowledgePoint = Awaited<
  ReturnType<typeof api.getKnowledgePoint>
>["knowledgePoint"];

export default function KnowledgePointDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<{
    id: string;
    knowledgePoint: KnowledgePoint | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    let active = true;

    api
      .getKnowledgePoint(id)
      .then((response) => {
        if (active) {
          setResult({
            id,
            knowledgePoint: response.knowledgePoint,
            error: null,
          });
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setResult({
            id,
            knowledgePoint: null,
            error:
              cause instanceof Error
                ? cause.message
                : "Knowledge point yüklenemedi.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const currentResult = result?.id === id ? result : null;
  const loading = !currentResult;
  const knowledgePoint = currentResult?.knowledgePoint;
  const error = currentResult?.error;

  return (
    <div className="max-w-5xl mx-auto p-8 space-y-6">
      <Link
        href="/knowledge-points"
        className="inline-flex items-center gap-2 text-blue-700 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Knowledge points
      </Link>

      {loading ? (
        <p className="text-gray-600">Yükleniyor...</p>
      ) : error || !knowledgePoint ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-red-800">
          {error || "Knowledge point bulunamadı."}
        </div>
      ) : (
        <>
          <div className="rounded-lg border border-gray-200 bg-white p-6 space-y-5">
            <div className="flex items-center gap-2 text-gray-600">
              <Brain className="w-5 h-5" />
              <span>Knowledge point</span>
            </div>
            <h1 className="text-2xl font-semibold text-gray-900">
              {knowledgePoint.fact}
            </h1>
            <p className="text-xs text-gray-500 break-all">
              ID: {knowledgePoint.id}
            </p>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <Detail
                label="Ders"
                value={
                  knowledgePoint.lesson.displayName ||
                  knowledgePoint.lesson.name
                }
              />
              <Detail
                label="Konu"
                value={
                  knowledgePoint.topic?.displayName ||
                  knowledgePoint.topic?.name
                }
              />
              <Detail
                label="Alt konu"
                value={
                  knowledgePoint.subtopic?.displayName ||
                  knowledgePoint.subtopic?.name
                }
              />
              <Detail label="Kaynak" value={knowledgePoint.source} />
              <Detail
                label="Onay durumu"
                value={knowledgePoint.approvalStatus}
              />
              <Detail
                label="Atomiklik"
                value={knowledgePoint.atomicityStatus}
              />
              <Detail
                label="Durum"
                value={knowledgePoint.isActive ? "Aktif" : "Pasif"}
              />
              <Detail label="Öncelik" value={knowledgePoint.priority} />
              <Detail
                label="Kaynak sayısı"
                value={knowledgePoint.sourceCount}
              />
              <Detail
                label="Sınav ilişkisi"
                value={knowledgePoint.examRelevance}
              />
              <Detail
                label="Sınav örüntüsü"
                value={knowledgePoint.examPattern}
              />
              <Detail
                label="Sınıflandırma güveni"
                value={knowledgePoint.classificationConfidence}
              />
              <Detail
                label="Oluşturulma"
                value={new Date(knowledgePoint.createdAt).toLocaleString(
                  "tr-TR",
                )}
              />
              <Detail
                label="Güncellenme"
                value={new Date(knowledgePoint.updatedAt).toLocaleString(
                  "tr-TR",
                )}
              />
            </dl>
            {knowledgePoint.rejectionReason && (
              <p className="rounded bg-red-50 p-3 text-sm text-red-800">
                Ret nedeni: {knowledgePoint.rejectionReason}
              </p>
            )}
          </div>

          <section className="rounded-lg border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Flashcard’lar ({knowledgePoint.flashcards.length})
            </h2>
            {knowledgePoint.flashcards.length === 0 ? (
              <p className="text-sm text-gray-500">
                Bu knowledge point için flashcard yok.
              </p>
            ) : (
              <div className="space-y-3">
                {knowledgePoint.flashcards.map((card) => (
                  <Link
                    key={card.id}
                    href={`/flashcards/${card.id}`}
                    className="block rounded border border-gray-200 p-4 hover:border-blue-400 hover:bg-blue-50"
                  >
                    <div className="flex flex-wrap gap-2 text-xs text-gray-500 mb-2">
                      <span>{card.cardType}</span>
                      <span>·</span>
                      <span>{card.approvalStatus}</span>
                    </div>
                    <p className="font-medium text-gray-900">{card.front}</p>
                    <p className="mt-1 text-sm text-gray-600">{card.back}</p>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div>
      <dt className="text-gray-500">{label}</dt>
      <dd className="font-medium text-gray-900">{value ?? "—"}</dd>
    </div>
  );
}
