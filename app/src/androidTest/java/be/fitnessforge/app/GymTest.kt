package be.fitnessforge.app

import android.media.MediaMetadataRetriever as Media
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import androidx.lifecycle.ViewModelProvider
import be.fitnessforge.model.*
import be.fitnessforge.data.Repository
import kotlinx.coroutines.runBlocking
import org.junit.*
import org.junit.Assert.*
import org.junit.runner.RunWith

@RunWith(AndroidJUnit4::class)
class GymTest {
    @get:Rule val ui=createAndroidComposeRule<MainActivity>()
    private val vm:Coach get()=ui.runOnIdle{ViewModelProvider(ui.activity)[Coach::class.java]}
    private fun text(label:String)=ui.onNodeWithText(label)
    private fun click(label:String)=text(label).performScrollTo().performClick()
    private fun saved(){
        val coach=vm
        ui.waitUntil(15000){!coach.ui.value.pending}
        assertFalse(coach.ui.value.writingError)
    }
    private fun ready()=ui.waitUntil(20000){ui.onAllNodesWithText("Full body · 3 jours").fetchSemanticsNodes().isNotEmpty()}
    private fun draft(number:Int,value:String)=ui.onAllNodes(hasSetTextAction())[number].performScrollTo().performTextReplacement(value)

    @Test fun pilot() {
        ready()
        // Run only on a fresh isolated virtual device.
        Assume.assumeTrue(vm.ui.value.sessions.isEmpty() && android.os.Build.MODEL.contains("sdk",true))
        text("Démarrer la séance A").performClick()
        draft(0,"25,5");draft(1,"12");saved()
        text("Liste").performClick()
        click("Leg curl assis")
        text("Comparer").assertExists()
        click("Flexion")
        ui.onNodeWithContentDescription("Retour").performScrollTo().performClick()
        ui.onNodeWithContentDescription("Retour").performScrollTo().performClick()
        text("25,5 kg").assertIsDisplayed()
        assertEquals("25,5",vm.ui.value.live!!.entry(0,0).kg)
        text("Valider la série").performClick()
        saved()
        text("SÉRIE 2 SUR 2").assertExists()
        text("REPOS").assertExists()
        text("+30 s").performClick()
        text("Pause").performClick()
        saved()
        assertTrue(vm.ui.value.live!!.rest.held>120000)
        draft(1,"11")
        saved()
        ui.activityRule.scenario.recreate()
        text("11").assertExists()
        ui.onNodeWithContentDescription("Mettre en pause").performClick()
        saved()
        val repo=Repository(InstrumentationRegistry.getInstrumentation().targetContext)
        try {
            val resumed=runBlocking{repo.read().single()}
            assertNotNull(resumed.pausedAt)
            assertEquals("11",resumed.entry(0,1).count)
            assertEquals("25,5",resumed.entry(0,0).kg)
            assertEquals(1,resumed.done)
            assertTrue(resumed.rest.held>0)
        }finally{repo.close()}
    }

    @Test fun secondVisit(){
        ready()
        Assume.assumeTrue(InstrumentationRegistry.getArguments().getString("secondVisit")=="true")
        val before=vm.ui.value.sessions.single()
        assertNotNull(before.pausedAt)
        assertEquals(1,before.done)
        text("Reprendre la séance A").performClick()
        text("SÉRIE 2 SUR 2").assertExists()
        text("11").assertExists()
        text("REPOS").assertExists()
        draft(0,"25,5")
        text("Valider la série").performClick()
        saved()
        text("Chest press guidée").assertExists()
        text("Bilan").performClick()
        click("Terminer la séance")
        saved()
        text("Journal").assertExists()
        assertEquals(2,vm.ui.value.sessions.single().done)
        assertNotNull(vm.ui.value.sessions.single().finished)
        text("Accueil").performClick()
        text("Démarrer la séance B").performClick()
        text("Liste").performClick()
        ui.onAllNodesWithText("Série 1 sur 2",substring=true)[3].performScrollTo().performClick()
        text("Rear Kick machine").assertExists()
        draft(0,"10");draft(1,"10")
        click("Gauche")
        text("Valider la série").assertIsNotEnabled()
        click("Droite")
        text("Valider la série").assertIsEnabled().performClick()
        saved()
        assertEquals(1,vm.ui.value.live!!.done)
        assertNotNull(vm.ui.value.live!!.entry(3,0).saved)
        ui.onNodeWithContentDescription("Mettre en pause").performClick()
        saved()
    }

    @Test fun catalogAndMedia(){
        ready()
        val repo=Repository(InstrumentationRegistry.getInstrumentation().targetContext)
        try{
            val assets=ui.activity.assets
            val catalog=repo.catalog()
            val metadata=assets.open("catalogue.json").bufferedReader().use { org.json.JSONObject(it.readText()) }
            assertEquals(5,metadata.getInt("visualRevision"))
            assertEquals(30,metadata.getInt("fps"))
            assertEquals(23,catalog.size)
            assertEquals(83,catalog.values.sumOf{it.steps.size})
            for(item in catalog.values){
                val options=android.graphics.BitmapFactory.Options().apply{inJustDecodeBounds=true}
                assets.open("photos/"+item.code+".webp").use{android.graphics.BitmapFactory.decodeStream(it,null,options)}
                assertTrue(options.outWidth>900)
                val uri=android.net.Uri.parse("android.resource://"+ui.activity.packageName+"/raw/forge_"+item.code.lowercase())
                val media=Media()
                try {
                    media.setDataSource(ui.activity,uri)
                    val duration=if(item.code in setOf("F5","F17","R1","G1"))18000L else 10000L
                    assertEquals(item.code,duration,media.extractMetadata(Media.METADATA_KEY_DURATION)!!.toLong())
                    assertEquals(item.code,"1080",media.extractMetadata(Media.METADATA_KEY_VIDEO_WIDTH))
                    assertEquals(item.code,"1080",media.extractMetadata(Media.METADATA_KEY_VIDEO_HEIGHT))
                    val start=requireNotNull(media.getFrameAtTime(0L,Media.OPTION_CLOSEST)){item.code}
                    try {
                        val at=if(item.code in setOf("F5","R1","G1"))245L else 460L
                        val frame=requireNotNull(media.getFrameAtTime(duration*at,Media.OPTION_CLOSEST)){item.code}
                        try {
                            // Exclude the title, progress strip and text from the motion check.
                            var differences=0
                            for(y in 110..880 step 8)for(x in 8..1070 step 8){
                                val r1=android.graphics.Color.red(start.getPixel(x,y))
                                val r2=android.graphics.Color.red(frame.getPixel(x,y))
                                if(kotlin.math.abs(r2-r1)>25)differences++
                            }
                            assertTrue("Mouvement absent "+item.code,differences>20)
                        }finally{frame.recycle()}
                    }finally{start.recycle()}
                } finally {media.release()}
            }
        }finally{repo.close()}
    }
}
