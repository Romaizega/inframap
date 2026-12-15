import { isIP } from "node:net";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);


export const pingHost = async (ip: string) => {

    if(isIP(ip) === 0) {
      throw new Error ("Invalid IP address")
    }
    try {
     const {stdout} = await execFileAsync("ping", ["-c", "4", "-W", "2", ip]);
  
    return { reachable: true, output: stdout };
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      throw error;
    }
    let output = ""
    if(error instanceof Error && "stdout" in error && typeof error.stdout === "string") {
      output =error.stdout
    }
    return { reachable: false, output };
  }
}