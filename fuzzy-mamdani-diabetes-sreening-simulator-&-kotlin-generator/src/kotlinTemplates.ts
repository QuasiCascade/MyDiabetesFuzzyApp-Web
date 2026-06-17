/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const kotlinTemplates = {
  structure: `MyDiabetesFuzzyApp/
├── app/
│   ├── build.gradle.kts          <-- Dependency config
│   └── src/
│       └── main/
│           ├── AndroidManifest.xml
│           └── java/com/puskesmas/diabetesfuzzy/
│               ├── MainActivity.kt        <-- App entry point
│               ├── fuzzy/
│               │   └── FuzzyEngine.kt     <-- Algoritma Fuzzy Mamdani (Core)
│               ├── viewmodel/
│               │   └── DiabetesViewModel.kt <-- MVVM State Holder
│               └── ui/
│                   ├── ScreenSkrining.kt  <-- Jetpack Compose UI
│                   └── theme/
│                       ├── Theme.kt
│                       ├── Color.kt
│                       └── Type.kt
└── build.gradle.kts (Project)`,

  gradle: `// app/build.gradle.kts
plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
}

android {
    namespace = "com.puskesmas.diabetesfuzzy"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.puskesmas.diabetesfuzzy"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    kotlinOptions {
        jvmTarget = "11"
    }
    buildFeatures {
        compose = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.activity.compose)
    
    // Jetpack Compose BOM & UI
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.compose.material3) // Material Design 3
    implementation(libs.androidx.lifecycle.viewmodel.compose) // ViewModel Compose
    implementation(libs.androidx.compose.icons.extended) // Extra icons

    testImplementation(libs.junit)
    androidTestImplementation(libs.androidx.junit)
    androidTestImplementation(libs.androidx.espresso.core)
    androidTestImplementation(platform(libs.androidx.compose.bom))
    androidTestImplementation(libs.androidx.compose.ui.test.junit4)
    debugImplementation(libs.androidx.compose.ui.tooling)
    debugImplementation(libs.androidx.compose.ui.test.manifest)
}`,

  engine: `package com.puskesmas.diabetesfuzzy.fuzzy

import kotlin.math.max
import kotlin.math.min

/**
 * Representasi Himpunan Fuzzy Keanggonaan Segitiga & Trapesium.
 * Dirancang ringan, mandiri, dan berkinerja tinggi tanpa dependensi eksternal.
 */
sealed class MembershipFunction {
    
    // Kelas Keanggotaan Segitiga (Triangular)
    class Triangle(val a: Double, val b: Double, val c: Double) : MembershipFunction() {
        override fun calculate(x: Double): Double {
            if (x <= a || x >= c) return 0.0
            if (x > a && x <= b) {
                return if (b - a == 0.0) 1.0 else (x - a) / (b - a)
            }
            if (x > b && x < c) {
                return if (c - b == 0.0) 1.0 else (c - x) / (c - b)
            }
            return 0.0
        }
    }

    // Kelas Keanggotaan Trapesium (Trapezoidal)
    class Trapezoid(val a: Double, val b: Double, val c: Double, val d: Double) : MembershipFunction() {
        override fun calculate(x: Double): Double {
            if (x <= a || x >= d) return 0.0
            if (x >= b && x <= c) return 1.0
            if (x > a && x < b) {
                return if (b - a == 0.0) 1.0 else (x - a) / (b - a)
            }
            if (x > c && x < d) {
                return if (d - c == 0.0) 1.0 else (d - x) / (d - c)
            }
            return 0.0
        }
    }

    abstract fun calculate(x: Double): Double
}

/**
 * Struktur Data untuk menampung seluruh state fuzzy input
 */
data class FuzzyInputState(
    val muda: Double,
    val paruhBaya: Double,
    val tua: Double,
    val kurus: Double,
    val normal: Double,
    val gemuk: Double,
    val rendahGda: Double,
    val normalGda: Double,
    val tinggiGda: Double,
    val rendahAkt: Double,
    val sedangAkt: Double,
    val tinggiAkt: Double
)

/**
 * Aturan Inferensi Fuzzy Mamdani
 */
data class FuzzyRuleResult(
    val id: Int,
    val text: String,
    val consequence: String, // "Rendah", "Sedang", "Tinggi"
    val firingStrength: Double
)

/**
 * Core Algoritma Fuzzy Mamdani untuk Skrining Risiko Diabetes
 */
object FuzzyEngine {

    // 1. Defenisikan Rentang Keanggotaan Variabel Input
    private val umurMuda = MembershipFunction.Trapezoid(0.0, 0.0, 30.0, 45.0)
    private val umurParuhBaya = MembershipFunction.Triangle(35.0, 50.0, 65.0)
    private val umurTua = MembershipFunction.Trapezoid(55.0, 68.0, 100.0, 100.0)

    private val bmiKurus = MembershipFunction.Trapezoid(0.0, 0.0, 17.0, 18.5)
    private val bmiNormal = MembershipFunction.Triangle(18.0, 21.75, 25.0)
    private val bmiGemuk = MembershipFunction.Trapezoid(24.0, 27.5, 50.0, 50.0)

    private val gdaRendah = MembershipFunction.Trapezoid(0.0, 0.0, 100.0, 140.0)
    private val gdaNormal = MembershipFunction.Triangle(120.0, 160.0, 200.0)
    private val gdaTinggi = MembershipFunction.Trapezoid(180.0, 220.0, 500.0, 500.0)

    private val aktRendah = MembershipFunction.Trapezoid(0.0, 0.0, 1.0, 3.0)
    private val aktSedang = MembershipFunction.Triangle(1.5, 3.0, 5.0)
    private val aktTinggi = MembershipFunction.Trapezoid(4.0, 5.5, 7.0, 7.0)

    // 2. Definisikan Rentang Keanggotaan Variabel Output (Risiko Diabetes)
    private val risikoRendah = MembershipFunction.Trapezoid(0.0, 0.0, 20.0, 40.0)
    private val risikoSedang = MembershipFunction.Triangle(25.0, 50.0, 75.0)
    private val risikoTinggi = MembershipFunction.Trapezoid(60.0, 80.0, 100.0, 100.0)

    /**
     * Langkah 1: Fuzzifikasi (Mengubah nilai tegas/crisp ke derajat keanggotaan)
     */
    fun fuzzify(umur: Double, bmi: Double, gda: Double, aktivitas: Double): FuzzyInputState {
        return FuzzyInputState(
            muda = umurMuda.calculate(umur),
            paruhBaya = umurParuhBaya.calculate(umur),
            tua = umurTua.calculate(umur),
            kurus = bmiKurus.calculate(bmi),
            normal = bmiNormal.calculate(bmi),
            gemuk = bmiGemuk.calculate(bmi),
            rendahGda = gdaRendah.calculate(gda),
            normalGda = gdaNormal.calculate(gda),
            tinggiGda = gdaTinggi.calculate(gda),
            rendahAkt = aktRendah.calculate(aktivitas),
            sedangAkt = aktSedang.calculate(aktivitas),
            tinggiAkt = aktTinggi.calculate(aktivitas)
        )
    }

    /**
     * Langkah 2: Evaluasi Aturan (Mamdani: Menggunakan operator MIN)
     */
    private fun evaluateRules(fs: FuzzyInputState): List<FuzzyRuleResult> {
        return listOf(
            FuzzyRuleResult(1, "IF BMI Gemuk AND GDA Tinggi THEN Risiko Tinggi", "Tinggi", min(fs.gemuk, fs.tinggiGda)),
            FuzzyRuleResult(2, "IF Umur Tua AND GDA Tinggi THEN Risiko Tinggi", "Tinggi", min(fs.tua, fs.tinggiGda)),
            FuzzyRuleResult(3, "IF GDA Tinggi AND Aktivitas Rendah THEN Risiko Tinggi", "Tinggi", min(fs.tinggiGda, fs.rendahAkt)),
            FuzzyRuleResult(4, "IF Umur Tua AND BMI Gemuk THEN Risiko Tinggi", "Tinggi", min(fs.tua, fs.gemuk)),
            FuzzyRuleResult(5, "IF Umur Paruh Baya AND GDA Tinggi THEN Risiko Tinggi", "Tinggi", min(fs.paruhBaya, fs.tinggiGda)),
            FuzzyRuleResult(6, "IF Umur Paruh Baya AND BMI Gemuk AND Aktivitas Rendah THEN Risiko Tinggi", "Tinggi", min(min(fs.paruhBaya, fs.gemuk), fs.rendahAkt)),
            FuzzyRuleResult(7, "IF BMI Gemuk AND Aktivitas Rendah THEN Risiko Tinggi", "Tinggi", min(fs.gemuk, fs.rendahAkt)),
            FuzzyRuleResult(8, "IF Umur Tua AND BMI Gemuk AND GDA Tinggi THEN Risiko Tinggi", "Tinggi", min(min(fs.tua, fs.gemuk), fs.tinggiGda)),
            FuzzyRuleResult(9, "IF GDA Tinggi THEN Risiko Tinggi", "Tinggi", fs.tinggiGda),
            FuzzyRuleResult(10, "IF BMI Normal AND Aktivitas Rendah THEN Risiko Sedang", "Sedang", min(fs.normal, fs.rendahAkt)),
            FuzzyRuleResult(11, "IF GDA Normal AND Aktivitas Sedang THEN Risiko Sedang", "Sedang", min(fs.normalGda, fs.sedangAkt)),
            FuzzyRuleResult(12, "IF BMI Normal AND GDA Normal THEN Risiko Sedang", "Sedang", min(fs.normal, fs.normalGda)),
            FuzzyRuleResult(13, "IF Umur Paruh Baya AND BMI Normal THEN Risiko Sedang", "Sedang", min(fs.paruhBaya, fs.normal)),
            FuzzyRuleResult(14, "IF Umur Tua AND BMI Normal THEN Risiko Sedang", "Sedang", min(fs.tua, fs.normal)),
            FuzzyRuleResult(15, "IF BMI Gemuk AND Aktivitas Tinggi THEN Risiko Sedang", "Sedang", min(fs.gemuk, fs.tinggiAkt)),
            FuzzyRuleResult(16, "IF Umur Paruh Baya AND Aktivitas Sedang THEN Risiko Sedang", "Sedang", min(fs.paruhBaya, fs.sedangAkt)),
            FuzzyRuleResult(17, "IF Umur Tua AND Aktivitas Tinggi THEN Risiko Sedang", "Sedang", min(fs.tua, fs.tinggiAkt)),
            FuzzyRuleResult(18, "IF Umur Muda AND BMI Normal AND GDA Rendah AND Aktivitas Tinggi THEN Risiko Rendah", "Rendah", min(min(fs.muda, fs.normal), min(fs.rendahGda, fs.tinggiAkt))),
            FuzzyRuleResult(19, "IF Umur Muda AND BMI Kurus AND GDA Rendah THEN Risiko Rendah", "Rendah", min(min(fs.muda, fs.kurus), fs.rendahGda)),
            FuzzyRuleResult(20, "IF Umur Muda AND BMI Normal AND Aktivitas Tinggi THEN Risiko Rendah", "Rendah", min(min(fs.muda, fs.normal), fs.tinggiAkt)),
            FuzzyRuleResult(21, "IF GDA Rendah AND Aktivitas Tinggi THEN Risiko Rendah", "Rendah", min(fs.rendahGda, fs.tinggiAkt)),
            FuzzyRuleResult(22, "IF BMI Normal AND Aktivitas Tinggi THEN Risiko Rendah", "Rendah", min(fs.normal, fs.tinggiAkt)),
            FuzzyRuleResult(23, "IF Umur Muda AND GDA Rendah THEN Risiko Rendah", "Rendah", min(fs.muda, fs.rendahGda)),
            FuzzyRuleResult(24, "IF Umur Muda AND Aktivitas Tinggi THEN Risiko Rendah", "Rendah", min(fs.muda, fs.tinggiAkt))
        )
    }

    /**
     * Langkah 3 & 4: Inferensi, Agregasi (MAX), dan Defuzzifikasi (Centroid)
     */
    fun calculateDiagnostics(
        umur: Double, 
        bmi: Double, 
        gda: Double, 
        aktivitas: Double
    ): ScreeningResult {
        // Step 1: Fuzzifikasi
        val fs = fuzzify(umur, bmi, gda, aktivitas)

        // Step 2: Kebangkitan Aturan (Inference)
        val ruleResults = evaluateRules(fs)

        // Step 3: Agregasi (MAX untuk konsekuens yang sejenis)
        var aggLow = 0.0
        var aggMed = 0.0
        var aggHigh = 0.0

        for (res in ruleResults) {
            when (res.consequence) {
                "Rendah" -> aggLow = max(aggLow, res.firingStrength)
                "Sedang" -> aggMed = max(aggMed, res.firingStrength)
                "Tinggi" -> aggHigh = max(aggHigh, res.firingStrength)
            }
        }

        // Step 4: Defuzzifikasi menggunakan Metode Centroid (Diskrit, langkah z = 1.0)
        var sumNumerator = 0.0
        var sumDenominator = 0.0

        for (z in 0..100) {
            val zDouble = z.toDouble()
            // Evaluasi derajat keanggotaan z pada output
            val muLow = risikoRendah.calculate(zDouble)
            val muMed = risikoSedang.calculate(zDouble)
            val muHigh = risikoTinggi.calculate(zDouble)

            // Komposisi implikasi min-cut
            val muLowCut = min(muLow, aggLow)
            val muMedCut = min(muMed, aggMed)
            val muHighCut = min(muHigh, aggHigh)

            // Agregasi MAX
            val muAgg = max(max(muLowCut, muMedCut), muHighCut)

            sumNumerator += zDouble * muAgg
            sumDenominator += muAgg
        }

        val score = if (sumDenominator > 0.0001) {
            sumNumerator / sumDenominator
        } else {
            50.0 // Default moderat jika tidak ada aturan terpicu
        }

        // Klasifikasi Output Kategori
        val level = when {
            score < 40.0 -> RiskLevel.RENDAH
            score <= 70.0 -> RiskLevel.SEDANG
            else -> RiskLevel.TINGGI
        }

        // Mempersiapkan deskripsi rekomendasi klinis
        val recommendation = when (level) {
            RiskLevel.RENDAH -> "Risiko rendah. Pertahankan gaya hidup sehat, konsumsi serat, dan tetap aktif berolahraga minimal 150 menit seminggu. Edukasi rutin 1 tahun sekali."
            RiskLevel.SEDANG -> "Risiko moderat. Sarankan pengaturan diet rendah karbohidrat sederhana, tingkatkan aktivitas fisik harian, dan rencanakan skrining ulang dalam 6 bulan."
            RiskLevel.TINGGI -> "RISIKO TINGGI! Sarankan kunjungan ke Dokter Puskesmas terdekat sesegera mungkin untuk pemeriksaan diagnostik lengkap (Gula Darah Puasa / HbA1c) dan konseling terapi diet."
        }

        return ScreeningResult(
            score = score,
            level = level,
            recommendation = recommendation,
            inputFuzzyState = fs,
            triggeredRulesCount = ruleResults.count { it.firingStrength > 0.0 },
            ruleResults = ruleResults
        )
    }
}

/**
 * Definisi Tingkat Risiko Diabetes
 */
enum class RiskLevel {
    RENDAH, SEDANG, TINGGI
}

/**
 * Output model final screening
 */
data class ScreeningResult(
    val score: Double,
    val level: RiskLevel,
    val recommendation: String,
    val inputFuzzyState: FuzzyInputState,
    val triggeredRulesCount: Int,
    val ruleResults: List<FuzzyRuleResult>
)`,

  viewmodel: `package com.puskesmas.diabetesfuzzy.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.puskesmas.diabetesfuzzy.fuzzy.FuzzyEngine
import com.puskesmas.diabetesfuzzy.fuzzy.ScreeningResult
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update

/**
 * ViewModel untuk mengelola state input skrining kesehatan dan memicu kalkulasi Fuzzy
 * mengikuti paradigma reactive dan arsitektur MVVM di Android.
 */
class DiabetesViewModel : ViewModel() {

    // Kumpulan State Input (Crisp Values)
    private val _umur = MutableStateFlow(35.0) // Standar 35 tahun
    val umur: StateFlow<Double> = _umur.asStateFlow()

    private val _bmi = MutableStateFlow(22.5) // BMI Normal default
    val bmi: StateFlow<Double> = _bmi.asStateFlow()

    private val _gda = MutableStateFlow(130.0) // Gula Darah rendah/normal default
    val gda: StateFlow<Double> = _gda.asStateFlow()

    private val _aktivitas = MutableStateFlow(3.0) // Sering 1-3x default seminggu
    val aktivitas: StateFlow<Double> = _aktivitas.asStateFlow()

    // Status Skrining Aktif (reactive update)
    val screeningResult: StateFlow<ScreeningResult?> = combine(
        _umur, _bmi, _gda, _aktivitas
    ) { u, b, g, a ->
        FuzzyEngine.calculateDiagnostics(u, b, g, a)
    }.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = null
    )

    // Setter Methods untuk dipanggil dari Compose UI
    fun updateUmur(newVal: Double) {
        _umur.update { newVal }
    }

    fun updateBmi(newVal: Double) {
        _bmi.update { newVal }
    }

    fun updateGda(newVal: Double) {
        _gda.update { newVal }
    }

    fun updateAktivitas(newVal: Double) {
        _aktivitas.update { newVal }
    }

    /**
     * Membantu menghitung BMI mandiri dari Berat Badan (kg) dan Tinggi Badan (cm)
     */
    fun calculateBmiFromWeights(weightKg: Double, heightCm: Double) {
        if (heightCm > 0) {
            val heightMeters = heightCm / 100.0
            val recalculatedBmi = weightKg / (heightMeters * heightMeters)
            // Limit range aman input
            _bmi.update { Math.max(10.0, Math.min(50.0, recalculatedBmi)) }
        }
    }
}`,

  ui: `package com.puskesmas.diabetesfuzzy.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.puskesmas.diabetesfuzzy.fuzzy.RiskLevel
import com.puskesmas.diabetesfuzzy.viewmodel.DiabetesViewModel
import java.util.Locale

/**
 * Tampilan Layar Utama Skrining Risiko Diabetes berbasis Fuzzy Logic Mamdani.
 * Desain bersih, kontras tinggi, aman digunakan di lapangan oleh Nakes Puskesmas.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ScreenSkrining(
    modifier: Modifier = Modifier,
    viewModel: DiabetesViewModel = viewModel()
) {
    val umur by viewModel.umur.collectAsState()
    val bmi by viewModel.bmi.collectAsState()
    val gda by viewModel.gda.collectAsState()
    val aktivitas by viewModel.aktivitas.collectAsState()
    val result by viewModel.screeningResult.collectAsState()

    val scrollState = rememberScrollState()

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "Puskesmas Digital",
                            style = MaterialTheme.typography.titleSmall.copy(
                                fontWeight = FontWeight.Normal,
                                color = MaterialTheme.colorScheme.onPrimaryContainer.copy(alpha = 0.7f)
                            )
                        )
                        Text(
                            text = "Skrining Diabetes (Mamdani)",
                            style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                ),
                actions = {
                    IconButton(onClick = {
                        // Reset form ke normal/sehat
                        viewModel.updateUmur(35.0)
                        viewModel.updateBmi(22.5)
                        viewModel.updateGda(130.0)
                        viewModel.updateAktivitas(3.0)
                    }) {
                        Icon(
                            imageVector = Icons.Default.Refresh,
                            contentDescription = "Reset Form"
                        )
                    }
                }
            )
        }
    ) { innerPadding ->
        Column(
            modifier = modifier
                .fillMaxSize()
                .padding(innerPadding)
                .verticalScroll(scrollState)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Header Banner Petunjuk Lapangan
            Card(
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceVariant
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Info,
                        contentDescription = "Petunjuk",
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.size(36.dp)
                    )
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(
                        text = "Silakan geser slider di bawah berdasarkan profil kesehatan pasien. Hasil risiko akan dikalkulasi instan menggunakan sistem inferensi fuzzy.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }

            // Panel Input Parameter
            Text(
                text = "PARAMETER PASIEN",
                style = MaterialTheme.typography.labelLarge.copy(
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.outline
                )
            )

            // Input 1: Umur
            InputSliderCard(
                title = "Umur Pasien",
                value = umur,
                range = 10f..90f,
                unit = "Tahun",
                icon = Icons.Default.Person,
                onValueChange = { viewModel.updateUmur(it.toDouble()) },
                subLabel = when {
                    umur < 40 -> "Himpunan Keanggotaan: Muda"
                    umur <= 60 -> "Himpunan Keanggotaan: Paruh Baya"
                    else -> "Himpunan Keanggotaan: Tua"
                }
            )

            // Input 2: Body Mass Index (BMI)
            InputSliderCard(
                title = "Body Mass Index (BMI)",
                value = bmi,
                range = 10f..45f,
                unit = "kg/m²",
                icon = Icons.Default.MonitorWeight,
                onValueChange = { viewModel.updateBmi(it.toDouble()) },
                subLabel = when {
                    bmi < 18.5 -> "Himpunan Keanggotaan: Kurus"
                    bmi <= 24.9 -> "Himpunan Keanggotaan: Normal"
                    else -> "Himpunan Keanggotaan: Gemuk / Obesitas"
                }
            )

            // Input 3: Gula Darah Sewaktu
            InputSliderCard(
                title = "Kadar Gula Darah Sewaktu (GDA)",
                value = gda,
                range = 60f..350f,
                unit = "mg/dL",
                icon = Icons.Default.WaterDrop,
                onValueChange = { viewModel.updateGda(it.toDouble()) },
                subLabel = when {
                    gda < 140 -> "Himpunan Keanggotaan: Rendah"
                    gda < 200 -> "Himpunan Keanggotaan: Normal"
                    else -> "Himpunan Keanggotaan: Tinggi"
                }
            )

            // Input 4: Aktivitas Fisik (Mingguan)
            InputSliderCard(
                title = "Aktivitas Fisik / Olahraga",
                value = aktivitas,
                range = 0f..7f,
                unit = "x / minggu",
                icon = Icons.Default.DirectionsRun,
                onValueChange = { viewModel.updateAktivitas(it.toDouble()) },
                subLabel = when {
                    aktivitas < 1.5 -> "Rendah (Jarang beraktivitas)"
                    aktivitas <= 4.0 -> "Sedang (1 hingga 3 kali seminggu)"
                    else -> "Tinggi (Aktif 4 kali atau lebih)"
                }
            )

            // Bagian Output Hasil Skrining
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = "HASIL DIAGNOSTIK FUZZY MAMDANI",
                style = MaterialTheme.typography.labelLarge.copy(
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.outline
                )
            )

            result?.let { res ->
                ScreeningResultCard(res = res)

                Spacer(modifier = Modifier.height(16.dp))
                FuzzifierDetailCard(res = res)

                Spacer(modifier = Modifier.height(16.dp))
                InferenceEngineCard(res = res)
            }
        }
    }
}

@Composable
fun InputSliderCard(
    title: String,
    value: Double,
    range: ClosedFloatingPointRange<Float>,
    unit: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    onValueChange: (Float) -> Unit,
    subLabel: String,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.surfaceVariant),
        modifier = modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary,
                    modifier = Modifier.size(24.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.SemiBold),
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.weight(1f))
                Text(
                    text = String.format(Locale.US, "%.1f %s", value, unit),
                    style = MaterialTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.secondary
                    )
                )
            }
            
            Spacer(modifier = Modifier.height(12.dp))
            
            Slider(
                value = value.toFloat(),
                onValueChange = onValueChange,
                valueRange = range,
                modifier = Modifier.fillMaxWidth()
            )
            
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = String.format(Locale.US, "Min: %.0f", range.start),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                Text(
                    text = subLabel,
                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = String.format(Locale.US, "Max: %.0f", range.endInclusive),
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}

@Composable
fun ScreeningResultCard(
    res: ScreeningResult,
    modifier: Modifier = Modifier
) {
    // Warnai layout sesuai tingkat risiko
    val (cardColor, contentColor, iconColor) = when (res.level) {
        RiskLevel.RENDAH -> Triple(
            Color(0xFFE8F5E9), // Light Green
            Color(0xFF1B5E20), // Dark Green
            Icons.Default.CheckCircle
        )
        RiskLevel.SEDANG -> Triple(
            Color(0xFFFFFDE7), // Light Yellow
            Color(0xFFF57F17), // Dark Goldenrod
            Icons.Default.Warning
        )
        RiskLevel.TINGGI -> Triple(
            Color(0xFFFFEBEE), // Light Red
            Color(0xFFB71C1C), // Deep Red
            Icons.Default.Error
        )
    }

    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = cardColor),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.Center,
                modifier = Modifier.fillMaxWidth()
            ) {
                Icon(
                    imageVector = iconColor,
                    contentDescription = null,
                    tint = contentColor,
                    modifier = Modifier.size(32.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = "RISIKO " + res.level.name,
                    style = MaterialTheme.typography.headlineSmall.copy(fontWeight = FontWeight.ExtraBold),
                    color = contentColor
                )
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Progress Bar / Skor Risiko numerical
            Text(
                text = String.format(Locale.US, "Skor Skor Risiko: %.1f / 100.0", res.score),
                style = MaterialTheme.typography.titleLarge.copy(
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onSurface
                )
            )

            Spacer(modifier = Modifier.height(12.dp))

            LinearProgressIndicator(
                progress = { (res.score / 100.0).toFloat() },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(10.dp)
                    .background(Color.White, shape = RoundedCornerShape(5.dp)),
                color = contentColor,
                strokeCap = androidx.compose.ui.graphics.StrokeCap.Round
            )

            Spacer(modifier = Modifier.height(16.dp))

            // Rekomendasi Klinis Lapangan
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White.copy(alpha = 0.8f)),
                shape = RoundedCornerShape(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Text(
                        text = "Rekomendasi Nakes / Panduan Tindakan:",
                        style = MaterialTheme.typography.titleSmall.copy(fontWeight = FontWeight.Bold),
                        color = Color.Black
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = res.recommendation,
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.DarkGray
                    )
                }
            }

            Spacer(modifier = Modifier.height(12.dp))

            // Status Mesin Inferensi
            Text(
                text = "Kalkulasi Fuzzy didasari oleh \${res.triggeredRulesCount} Aturan Mamdani yang aktif secara simultan.",
                style = MaterialTheme.typography.bodySmall,
                textAlign = TextAlign.Center,
                color = Color.Gray
            )
        }
    }
}

@Composable
fun FuzzifierDetailCard(
    res: ScreeningResult,
    modifier: Modifier = Modifier
) {
    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.surfaceVariant),
        modifier = modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Text(
                text = "Detail Keanggotaan Fuzzy (Fuzzifier)",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                color = MaterialTheme.colorScheme.primary
            )
            Spacer(modifier = Modifier.height(12.dp))
            
            // 1. Umur
            FuzzyMembershipRow(
                title = "1. Umur Pasien",
                items = listOf(
                    Triple("Muda", res.inputFuzzyState.muda, Color(0xFF2196F3)),
                    Triple("Paruh Baya", res.inputFuzzyState.paruhBaya, Color(0xFF4CAF50)),
                    Triple("Tua", res.inputFuzzyState.tua, Color(0xFFFF9800))
                )
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
            Spacer(modifier = Modifier.height(16.dp))
            
            // 2. BMI
            FuzzyMembershipRow(
                title = "2. Body Mass Index (BMI)",
                items = listOf(
                    Triple("Kurus", res.inputFuzzyState.kurus, Color(0xFF2196F3)),
                    Triple("Normal", res.inputFuzzyState.normal, Color(0xFF4CAF50)),
                    Triple("Gemuk", res.inputFuzzyState.gemuk, Color(0xFFF44336))
                )
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
            Spacer(modifier = Modifier.height(16.dp))
            
            // 3. GDA
            FuzzyMembershipRow(
                title = "3. Kadar Gula Darah (GDA)",
                items = listOf(
                    Triple("Rendah", res.inputFuzzyState.rendahGda, Color(0xFF2196F3)),
                    Triple("Normal", res.inputFuzzyState.normalGda, Color(0xFF4CAF50)),
                    Triple("Tinggi", res.inputFuzzyState.tinggiGda, Color(0xFFF44336))
                )
            )
            
            Spacer(modifier = Modifier.height(16.dp))
            HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant)
            Spacer(modifier = Modifier.height(16.dp))
            
            // 4. Aktivitas
            FuzzyMembershipRow(
                title = "4. Aktivitas Fisik / Olahraga",
                items = listOf(
                    Triple("Rendah", res.inputFuzzyState.rendahAkt, Color(0xFFF44336)),
                    Triple("Sedang", res.inputFuzzyState.sedangAkt, Color(0xFFFF9800)),
                    Triple("Tinggi", res.inputFuzzyState.tinggiAkt, Color(0xFF4CAF50))
                )
            )
        }
    }
}

@Composable
fun FuzzyMembershipRow(
    title: String,
    items: List<Triple<String, Double, Color>>
) {
    Column {
        Text(
            text = title,
            style = MaterialTheme.typography.bodyMedium.copy(fontWeight = FontWeight.Bold),
            color = MaterialTheme.colorScheme.onSurface
        )
        Spacer(modifier = Modifier.height(8.dp))
        
        items.forEach { (label, value, color) ->
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp)
            ) {
                Text(
                    text = label,
                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                    modifier = Modifier.width(90.dp),
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(12.dp)
                        .background(
                            color = MaterialTheme.colorScheme.surfaceVariant,
                            shape = RoundedCornerShape(6.dp)
                        )
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(fraction = value.toFloat().coerceIn(0f, 1f))
                            .background(
                                color = color,
                                shape = RoundedCornerShape(6.dp)
                            )
                    )
                }
                
                Spacer(modifier = Modifier.width(12.dp))
                
                Text(
                    text = String.format(Locale.US, "μ = %.2f", value),
                    style = MaterialTheme.typography.bodySmall.copy(
                        fontWeight = FontWeight.Bold,
                        fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace
                    ),
                    color = if (value > 0.0) color else MaterialTheme.colorScheme.outline,
                    modifier = Modifier.width(60.dp),
                    textAlign = TextAlign.End
                )
            }
        }
    }
}

@Composable
fun InferenceEngineCard(
    res: ScreeningResult,
    modifier: Modifier = Modifier
) {
    var showAllRules by remember { mutableStateOf(false) }
    
    Card(
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.surfaceVariant),
        modifier = modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp)) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Inference Engine (Aturan Teraktif)",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold),
                        color = MaterialTheme.colorScheme.primary
                    )
                    Text(
                        text = "Mamdani AND = MIN, AGGREGATION = MAX",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.outline
                    )
                }
                
                TextButton(onClick = { showAllRules = !showAllRules }) {
                    Text(text = if (showAllRules) "Sembunyikan" else "Lihat Semua")
                }
            }
            
            Spacer(modifier = Modifier.height(12.dp))
            
            val displayedRules = if (showAllRules) {
                res.ruleResults
            } else {
                res.ruleResults.filter { it.firingStrength > 0.0 }
            }
            
            if (displayedRules.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Tidak ada aturan fuzzy yang aktif untuk input saat ini.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.outline
                    )
                }
            } else {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    displayedRules.forEach { rule ->
                        val isActive = rule.firingStrength > 0.0
                        val (bgColor, borderColor, badgeColor) = if (isActive) {
                            Triple(
                                MaterialTheme.colorScheme.primaryContainer,
                                MaterialTheme.colorScheme.primary,
                                MaterialTheme.colorScheme.onPrimaryContainer
                            )
                        } else {
                            Triple(
                                MaterialTheme.colorScheme.surface,
                                MaterialTheme.colorScheme.surfaceVariant,
                                MaterialTheme.colorScheme.outline
                            )
                        }
                        
                        Card(
                            shape = RoundedCornerShape(8.dp),
                            border = BorderStroke(1.dp, borderColor),
                            colors = CardDefaults.cardColors(containerColor = bgColor),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .background(
                                                color = if (isActive) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.outline,
                                                shape = RoundedCornerShape(4.dp)
                                            )
                                            .padding(horizontal = 6.dp, py = 2.dp)
                                    ) {
                                        Text(
                                            text = "R\${rule.id}",
                                            style = MaterialTheme.typography.labelSmall.copy(
                                                fontWeight = FontWeight.Bold,
                                                color = MaterialTheme.colorScheme.onPrimary
                                            )
                                        )
                                    }
                                    
                                    Spacer(modifier = Modifier.weight(1f))
                                    
                                    if (isActive) {
                                        Text(
                                            text = String.format(Locale.US, "Weight (MIN) = %.3f", rule.firingStrength),
                                            style = MaterialTheme.typography.bodySmall.copy(
                                                fontWeight = FontWeight.Bold,
                                                fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace
                                            ),
                                            color = MaterialTheme.colorScheme.primary
                                        )
                                    }
                                }
                                
                                Spacer(modifier = Modifier.height(8.dp))
                                
                                Text(
                                    text = rule.text,
                                    style = MaterialTheme.typography.bodySmall.copy(fontWeight = FontWeight.Medium),
                                    color = MaterialTheme.colorScheme.onSurface
                                )
                                
                                Spacer(modifier = Modifier.height(8.dp))
                                HorizontalDivider(color = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f))
                                Spacer(modifier = Modifier.height(6.dp))
                                
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = "Konsekuensi:",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = MaterialTheme.colorScheme.outline
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    
                                    val (conseColor, labelColor) = when (rule.consequence) {
                                        "Tinggi" -> Pair(Color(0xFFFFEBEE), Color(0xFFC62828))
                                        "Sedang" -> Pair(Color(0xFFFFF8E1), Color(0xFFE65100))
                                        else -> Pair(Color(0xFFE8F5E9), Color(0xFF2E7D32))
                                    }
                                    
                                    Box(
                                        modifier = Modifier
                                            .background(color = conseColor, shape = RoundedCornerShape(4.dp))
                                            .padding(horizontal = 6.dp, py = 2.dp)
                                    ) {
                                        Text(
                                            text = "Risiko \${rule.consequence}",
                                            style = MaterialTheme.typography.labelSmall.copy(
                                                fontWeight = FontWeight.Bold,
                                                color = labelColor
                                            )
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
`
};
