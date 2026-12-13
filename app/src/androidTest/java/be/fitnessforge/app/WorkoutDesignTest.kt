package be.fitnessforge.app

import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import be.fitnessforge.data.Repository
import be.fitnessforge.designsystem.ForgeTheme
import be.fitnessforge.domain.startSession
import be.fitnessforge.model.*
import be.fitnessforge.workout.Workout
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class WorkoutDesignTest {
    @get:Rule val ui=createComposeRule()

    @Test fun squatControlsDoNotSaveExamples() {
        val repo=Repository(InstrumentationRegistry.getInstrumentation().targetContext)
        val catalog=repo.catalog()
        val plan=repo.plan()
        repo.close()
        val session=mutableStateOf(startSession(plan,Template.B,System.currentTimeMillis(),1)
            .copy(rest=Rest(held=89000)))
        var viewed=""
        ui.setContent{
            ForgeTheme{
                Workout(session.value,plan,catalog,null,null,{session.value=it},{},{},{},{},
                    {viewed=it.code},{})
            }
        }
        fun tap(label:String)=ui.onNodeWithContentDescription(label).performScrollTo().performClick()
        val save=ui.onNodeWithText("Valider la série")
        ui.onNodeWithText("Liste").assertIsDisplayed()
        ui.onNodeWithText("Bilan").assertIsDisplayed()
        save.assertIsNotEnabled()
        assertTrue(session.value.entries.isEmpty())
        ui.onNodeWithText("Voir la démonstration").performScrollTo().performClick()
        ui.runOnIdle{assertEquals("F7",viewed)}
        ui.onNodeWithText("Modifier l’exercice").performScrollTo().performClick()
        ui.onNodeWithText("Hack squat").assertExists()
        ui.onNodeWithText("Annuler").performClick()
        tap("Augmenter Charge · kg au total")
        ui.onNodeWithText("2.5 kg").assertIsDisplayed()
        save.assertIsNotEnabled()
        tap("Augmenter Répétitions")
        tap("Diminuer Répétitions")
        tap("Augmenter Répétitions en réserve")
        ui.onNodeWithText("Machine, réglages et notes").performScrollTo().performClick()
        ui.onNodeWithText("Réglages").assertExists()
        ui.onNodeWithText("Machine, réglages et notes").performScrollTo().performClick()
        ui.onNodeWithText("01:29").assertExists()
        ui.onNodeWithText("−15 s").performClick()
        ui.onNodeWithText("01:14").assertExists()
        ui.onNodeWithContentDescription("Arrêter le repos").performClick()
        ui.onNodeWithText("01:14").assertDoesNotExist()
        val draft=session.value.entry(0,0)
        assertEquals("2.5",draft.kg)
        assertEquals("10",draft.count)
        assertEquals("1",draft.reserve)
        save.assertIsEnabled().performClick()
        ui.runOnIdle {
            assertEquals(1,session.value.done)
            assertNotNull(session.value.entry(0,0).saved)
            assertTrue(session.value.rest.until>System.currentTimeMillis())
        }
        ui.onNodeWithText("SÉRIE 2 SUR 2").assertExists()
        save.assertIsNotEnabled()
    }
}
