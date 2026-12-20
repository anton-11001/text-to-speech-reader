import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, AppText } from '@/components/ui';
import { Radii, Spacing } from '@/constants/theme';
import type { DocumentSummary } from '@/services/document/document-service';
import { documentService } from '@/services/document/expo-document-service';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong while importing the file.';
}

export function LibraryScreen() {
  const [documents, setDocuments] = useState<readonly DocumentSummary[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  const refreshDocuments = useCallback(async () => {
    setDocuments(await documentService.listDocuments());
  }, []);

  useEffect(() => {
    documentService
      .listDocuments()
      .then((items) => {
        setDocuments(items);
      })
      .catch((error: unknown) => {
        setErrorMessage(getErrorMessage(error));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [refreshDocuments]);

  const importDocument = useCallback(async () => {
    setErrorMessage(null);
    setImporting(true);
    try {
      const imported = await documentService.pickAndImportTxt();
      if (imported) await refreshDocuments();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setImporting(false);
    }
  }, [refreshDocuments]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AppText variant="heading">Your audiobooks</AppText>
          <AppText>Import a TXT document to prepare it for offline audio generation.</AppText>
        </View>

        <AppButton
          disabled={importing}
          label={importing ? 'Importing…' : 'Import TXT document'}
          onPress={() => {
            void importDocument();
          }}
        />

        {errorMessage ? (
          <View style={styles.errorCard}>
            <AppText>{errorMessage}</AppText>
          </View>
        ) : null}

        {loading ? <ActivityIndicator size="large" /> : null}

        {!loading && documents.length === 0 ? (
          <View style={styles.emptyCard}>
            <AppText>No documents yet.</AppText>
            <AppText>Your imported books stay on this device.</AppText>
          </View>
        ) : null}

        {documents.map((document) => (
          <View key={document.id} style={styles.documentCard}>
            <AppText>{document.title}</AppText>
            <AppText variant="caption">
              {`${document.completedChunks} of ${document.totalChunks} audio chunks generated`}
            </AppText>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { gap: Spacing.four, padding: Spacing.four },
  header: { gap: Spacing.two },
  documentCard: { borderRadius: Radii.card, gap: Spacing.one, padding: Spacing.three },
  emptyCard: {
    alignItems: 'center',
    borderRadius: Radii.card,
    gap: Spacing.two,
    padding: Spacing.four,
  },
  errorCard: { borderRadius: Radii.card, padding: Spacing.three },
});
