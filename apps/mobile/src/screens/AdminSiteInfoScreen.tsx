import { useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { SafeAreaView } from "react-native-safe-area-context";
import { isValidKoreanPhone, type SiteInfo } from "@sinity/shared";
import { AppHeader } from "../components/AppHeader";
import { BottomNav } from "../components/BottomNav";
import { Alert } from "../lib/alert";
import { api } from "../lib/api";
import { sectionsToText, supportDocs } from "../lib/supportDocs";
import { useSiteInfo } from "../lib/useSiteInfo";
import type { RootStackParamList } from "../navigation/types";
import { colors } from "../theme";

type Props = NativeStackScreenProps<RootStackParamList, "AdminSiteInfo">;

const defaults = { privacy: sectionsToText(supportDocs.privacy.sections), terms: sectionsToText(supportDocs.terms.sections) };

export function AdminSiteInfoScreen({ navigation }: Props) {
  const { info, error: loadError, reload } = useSiteInfo();
  const [form, setForm] = useState<SiteInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Faqat birinchi yuklanishda to'ldiriladi: ekranga qaytganda yozilayotgan matn yo'qolmasligi uchun.
  useEffect(() => {
    if (info) setForm((f) => f ?? { ...info, privacy: info.privacy || defaults.privacy, terms: info.terms || defaults.terms });
  }, [info]);

  const update = (key: keyof SiteInfo) => (value: string) => setForm((f) => f && { ...f, [key]: value });

  async function submit() {
    if (!form || submitting) return;
    setError(null);
    const supportPhone = form.supportPhone.trim();
    if (supportPhone && !isValidKoreanPhone(supportPhone)) return setError("전화번호를 올바르게 입력해주세요");
    setSubmitting(true);
    try {
      // O'zgartirilmagan asl matn bazaga yozilmaydi - ilovadagi matn yangilansa, u ham yangilanadi.
      await api.put("/site-info", {
        ...form,
        supportPhone,
        privacy: form.privacy.trim() === defaults.privacy ? "" : form.privacy,
        terms: form.terms.trim() === defaults.terms ? "" : form.terms,
      });
      Alert.alert("저장 완료", "변경한 내용이 앱과 웹에 바로 반영됩니다.", [{ text: "확인", onPress: () => navigation.goBack() }]);
    } catch (err: any) {
      setError(err?.message ?? "저장하지 못했습니다");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={[]}>
      <AppHeader />
      <View style={styles.header}>
        <Pressable accessibilityLabel="뒤로" hitSlop={12} onPress={() => navigation.goBack()}>
          <MaterialIcons name="chevron-left" size={28} color={colors.navy} />
        </Pressable>
        <Text style={styles.headerTitle}>고객센터 정보 관리</Text>
      </View>

      {form ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Field label="고객센터 전화번호" hint="비워두면 고객센터에 전화 문의가 표시되지 않습니다." value={form.supportPhone} onChangeText={update("supportPhone")} placeholder="예: 02-123-4567" keyboardType="phone-pad" maxLength={20} />
            <Field label="상담 시간" value={form.supportHours} onChangeText={update("supportHours")} placeholder="예: 평일 09:00 - 18:00" maxLength={100} />
            <Field label="개인정보 처리방침" hint={DOC_HINT} value={form.privacy} onChangeText={update("privacy")} multiline maxLength={10000} />
            <Field label="이용약관" hint={DOC_HINT} value={form.terms} onChangeText={update("terms")} multiline maxLength={10000} />
          </ScrollView>
          <View style={styles.footer}>
            {error && <Text style={styles.error}>{error}</Text>}
            <Pressable onPress={submit} disabled={submitting} style={[styles.submit, submitting && { opacity: 0.6 }]}>
              {submitting ? <ActivityIndicator color={colors.white} /> : <Text style={styles.submitText}>저장하기</Text>}
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      ) : (
        <View style={styles.center}>
          {loadError ? (
            <Pressable onPress={reload}><Text style={styles.hint}>불러오지 못했습니다. 눌러서 다시 시도해주세요.</Text></Pressable>
          ) : (
            <ActivityIndicator color={colors.brand} />
          )}
        </View>
      )}
      <BottomNav active="MyPage" />
    </SafeAreaView>
  );
}

const DOC_HINT = "항목 사이는 한 줄을 비우고, 각 항목의 첫 줄은 제목으로 표시됩니다. 모두 지우면 기본 문구로 돌아갑니다.";

function Field({ label, hint, multiline, ...props }: { label: string; hint?: string; multiline?: boolean } & React.ComponentProps<typeof TextInput>) {
  return (
    <>
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      <TextInput
        {...props}
        accessibilityLabel={label}
        multiline={multiline}
        placeholderTextColor={colors.gray}
        style={[styles.input, multiline && styles.inputMulti, { outlineStyle: "none" } as any]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.white },
  header: { height: 52, flexDirection: "row", alignItems: "center", paddingHorizontal: 14 },
  headerTitle: { flex: 1, marginLeft: 7, fontSize: 20, fontWeight: "800", color: colors.navy },
  content: { padding: 18, paddingBottom: 30 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  label: { marginTop: 16, marginBottom: 7, fontSize: 16, fontWeight: "800", color: colors.navy },
  hint: { marginBottom: 7, fontSize: 14, lineHeight: 20, color: "#7b8797" },
  input: { borderWidth: 1, borderColor: "#dfe5eb", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, color: colors.navy },
  inputMulti: { minHeight: 320, lineHeight: 23, textAlignVertical: "top" },
  error: { marginBottom: 10, color: "#ef4444", fontSize: 14 },
  footer: { padding: 15, borderTopWidth: 1, borderTopColor: "#edf0f4" },
  submit: { backgroundColor: colors.brand, borderRadius: 999, paddingVertical: 14, alignItems: "center" },
  submitText: { color: colors.white, fontSize: 16, fontWeight: "700" },
});
