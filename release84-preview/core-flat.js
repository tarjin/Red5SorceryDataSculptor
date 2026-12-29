  // DS-WORKFLOW 1.0: a versioned front end for the same validated operation model.
  function flatText(model, intent, evidence=null) {
    const m=typeof model==="string"?parse(model):{...parse(serialize(model)),workflowName:model.workflowName};
    const title=m.workflowName|| (m.jobs.length===1?m.jobs[0].name:"Data Sculptor Workflow");
    const q=quote, cert=intent||m.certification;
    if(!cert||typeof cert.purpose!=="string"||!cert.purpose.trim()||typeof cert.certifierId!=="string"||!cert.certifierId.trim())throw Error("Workflow requires Suitcase purpose and Certifier ID");
    // PURPOSE supports actual line breaks and doubled apostrophes; other fields remain single-line.
    let t="DS-WORKFLOW 1.0;\nWORKFLOW "+q(title)+";\n";
    if(evidence)t+="WORKFLOW RUN ID "+q(evidence.runId)+";\n";
    t+="\n"+m.requires.map(n=>"REQUIRES FILE "+q(n)+";\n").join("")+(m.requiresStores||[]).map(n=>"REQUIRES STORE "+q(n)+";\n").join("")+"\n";
    t+=m.jobs.map(j=>"WORK ORDER "+q(j.name)+";\n"+stepText(j)).join("\n");
    t+="\nSUITCASE CERTIFICATION;\nBEGIN\n    PURPOSE "+q(cert.purpose)+";\n    CERTIFIER ID "+q(cert.certifierId)+";\n";
    if(cert.projectId)t+="    PROJECT ID "+q(cert.projectId)+";\n";
    if(evidence){
      t+="    SUITCASE NAME "+q(evidence.suitcaseName)+";\n    CERTIFICATE ID "+q(evidence.certificateId)+";\n    CERTIFICATION UTC "+q(evidence.utc)+";\n    CERTIFICATE FILE "+q(evidence.certificateName)+" SHA256 "+q(evidence.certificateSha256)+";\n";
      if(evidence.buildDetails){
        const b=evidence.buildDetails,k=b.retainedKernel;
        t+="    BUILD DETAILS;\n    BEGIN\n"+
          "        SCHEMA VERSION "+b.schemaVersion+";\n        BUILD "+b.build+";\n"+
          [["GENERATED UTC",b.generatedUtc],["SOURCE REVISION",b.sourceRevision],["ARCHITECTURE",b.architecture],["RUST VERSION",b.rust],["TARGET",b.target]].map(([n,v])=>"        "+n+" "+q(v)+";\n").join("");
        if(k)t+="        RETAINED KERNEL "+q(k.component)+";\n        BEGIN\n"+[["COMPILER",k.compiler],["COMPILER VERSION",k.compilerVersion],["SHA256",k.sha256]].map(([n,v])=>"            "+n+" "+q(v)+";\n").join("")+"        END;\n";
        for(const d of b.dependencies||[])t+="        DEPENDENCY "+q(d.component)+" VERSION "+q(d.version)+" LICENCE "+q(d.licence)+";\n";
        t+="    END;\n";
      }
      if(evidence.zip)t+="    SUPPORTING ZIP FILE "+q(evidence.zip.name)+" BYTES "+evidence.zip.size+" SHA256 "+q(evidence.zip.sha)+";\n";
    }
    t+="END;\n";
    if(new TextEncoder().encode(t).length>LIMIT)throw Error("Workflow exceeds 1 MiB");
    parse(t);return t;
  }
