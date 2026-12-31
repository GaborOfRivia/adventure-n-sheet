import type {ClassRule} from "@/types/rules";
export const wizardFeatures:ClassRule["features"]=[
 [1,"spellcasting","Varázslás","Intelligenciával varázsolsz. Hat 1. szintű varázslattal kezdesz, minden további varázslószint két új bejegyzést ad. Fókuszod lehet a varázskönyved vagy egy arkán fókusz."],
 [1,"ritual-adept","Rituálék ismerője","A könyvedből olvasva előkészítés nélkül is elmondhatod a benne lévő rituális varázslatokat rituáléként."],
 [1,"arcane-recovery","Arkán visszanyerés","Rövid pihenő végén visszanyerhetsz legfeljebb 5. szintű varázshelyeket. A szintek összege legfeljebb a varázslószinted fele, felfelé kerekítve. Hosszú pihenő után használhatod újra."],
 [2,"scholar","Tudós","Válassz szakértelmet a varázskönyvben felsorolt képzettségeid közül egy olyanhoz, amelyben már jártas vagy."],
 [5,"memorize-spell","Memorizálás","Rövid pihenő végén a könyvedből lecserélhetsz egy előkészített, legalább 1. szintű varázslatot."],
 [18,"spell-mastery","Varázslat-mesterség","Egy 1. és egy 2. szintű, egy akcióval elmondható varázslatod mindig előkészített. Alapszinten varázshely nélkül használhatod őket. Hosszú pihenő után az egyiket azonos szintűre cserélheted."],
 [20,"signature-spells","Védjegyvarázslatok","Két 3. szintű varázslatod mindig előkészített. Mindkettőt egyszer varázshely nélkül is elmondhatod 3. szinten. Rövid vagy hosszú pihenő után újra használhatod őket."],
].map(([level,id,name,description])=>({id:String(id),level:Number(level),name:String(name),description:String(description),activation:"passive" as const,effects:[]}));
